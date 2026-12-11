import { Prisma, TicketStatus } from '@prisma/client';
import { prisma } from '../config/db.js';
import { AppError } from '../middleware/error-handler.js';
import { Clock, defaultClock, getQueueDate } from '../utils/clock.js';
import { canTransition } from '../utils/state-machine.js';

export const NO_SHOW_SECONDS = 120;
export const NO_SHOW_WINDOW_MS = NO_SHOW_SECONDS * 1000;

export interface ActiveServingTicketDto {
  id: string;
  displayNumber: string;
  status: TicketStatus;
  calledAt: string | null;
  startedAt: string | null;
}

export interface WaitingQueueTicketDto {
  id: string;
  displayNumber: string;
  queueNumber: number;
  createdAt: string;
  userFullName: string;
}

export interface StaffSeriesQueueDto {
  seriesId: string;
  code: string;
  name: string;
  isActive: boolean;
  activeServing: ActiveServingTicketDto | null;
  waitingQueue: WaitingQueueTicketDto[];
}

export interface SeriesStatusResultDto {
  id: string;
  code: string;
  name: string;
  isActive: boolean;
}

export interface CallNextResultDto {
  ticketId: string;
  displayNumber: string;
  status: TicketStatus;
  handledByStaffId: string | null;
  calledAt: string;
  serverNow: string;
}

export interface NoShowResultDto {
  id: string;
  displayNumber: string;
  status: TicketStatus;
  forfeitedAt: string;
}

export interface StartUnboxingResultDto {
  ticketId: string;
  status: TicketStatus;
  startedAt: string;
}

export interface CompleteTicketResultDto {
  ticketId: string;
  status: TicketStatus;
  completedAt: string;
}

export interface SeriesDailyAnalyticsDto {
  seriesCode: string;
  seriesName: string;
  totalTickets: number;
  completedCount: number;
  cancelledCount: number;
  noShowCount: number;
  waitingCount: number;
  avgWaitTimeSeconds: number;
  avgServiceTimeSeconds: number;
  noShowRate: number;
}

export interface DailyAnalyticsResultDto {
  date: string;
  series: SeriesDailyAnalyticsDto[];
}

/**
 * Checks if the caught error represents a violation of unique_active_staff_ticket.
 * Handles both Prisma model update (P2002) and raw query (P2010 / Postgres 23505).
 */
export function isStaffBusyError(error: unknown): boolean {
  if (error instanceof Prisma.PrismaClientKnownRequestError) {
    if (error.code === 'P2002') {
      const target = error.meta?.target;
      const targetStr = Array.isArray(target) ? target.join(',') : String(target ?? '');
      return (
        targetStr.includes('handledByStaffId') ||
        targetStr.includes('unique_active_staff_ticket') ||
        error.message.includes('unique_active_staff_ticket')
      );
    }
    if (error.code === 'P2010') {
      return (
        error.message.includes('unique_active_staff_ticket') ||
        error.message.includes('23505')
      );
    }
  }
  return false;
}

export class StaffService {
  async getStaffTickets(
    staffId: string,
    clock: Clock = defaultClock,
  ): Promise<{ series: StaffSeriesQueueDto[]; serverNow: string }> {
    // 1. Fetch assigned series for this staff member
    const assignments = await prisma.staffSeriesAssignment.findMany({
      where: { staffId },
      include: {
        series: true,
      },
      orderBy: {
        series: { code: 'asc' },
      },
    });

    const seriesResult: StaffSeriesQueueDto[] = [];

    for (const assignment of assignments) {
      // 2. Check active serving ticket for this staff in this series
      const activeServingTicket = await prisma.queueTicket.findFirst({
        where: {
          handledByStaffId: staffId,
          seriesId: assignment.seriesId,
          status: { in: [TicketStatus.CALLED, TicketStatus.UNBOXING] },
        },
      });

      const activeServing: ActiveServingTicketDto | null = activeServingTicket
        ? {
            id: activeServingTicket.id,
            displayNumber: activeServingTicket.displayNumber,
            status: activeServingTicket.status,
            calledAt: activeServingTicket.calledAt?.toISOString() ?? null,
            startedAt: activeServingTicket.startedAt?.toISOString() ?? null,
          }
        : null;

      // 3. Fetch waiting queue ordered by queueDate asc, queueNumber asc (FIFO across days)
      const waitingTickets = await prisma.queueTicket.findMany({
        where: {
          seriesId: assignment.seriesId,
          status: TicketStatus.WAITING,
        },
        orderBy: [
          { queueDate: 'asc' },
          { queueNumber: 'asc' },
        ],
        include: {
          user: {
            select: { fullName: true },
          },
        },
      });

      const waitingQueue: WaitingQueueTicketDto[] = waitingTickets.map((t) => ({
        id: t.id,
        displayNumber: t.displayNumber,
        queueNumber: t.queueNumber,
        createdAt: t.createdAt.toISOString(),
        userFullName: t.user.fullName,
      }));

      seriesResult.push({
        seriesId: assignment.series.id,
        code: assignment.series.code,
        name: assignment.series.name,
        isActive: assignment.series.isActive,
        activeServing,
        waitingQueue,
      });
    }

    return {
      series: seriesResult,
      serverNow: clock.now().toISOString(),
    };
  }

  async callNext(
    staffId: string,
    seriesId: string,
    clock: Clock = defaultClock,
  ): Promise<CallNextResultDto> {
    // 1. Check Series Assignment (BR-05, AC-25)
    const assignment = await prisma.staffSeriesAssignment.findUnique({
      where: {
        staffId_seriesId: {
          staffId,
          seriesId,
        },
      },
    });

    if (!assignment) {
      throw new AppError(403, 'FORBIDDEN_SERIES', 'Staff is not assigned to this series');
    }

    // 2. Staff Busy Pre-check (BR-06, AC-24)
    const activeServing = await prisma.queueTicket.findFirst({
      where: {
        handledByStaffId: staffId,
        status: { in: [TicketStatus.CALLED, TicketStatus.UNBOXING] },
      },
    });

    if (activeServing) {
      throw new AppError(409, 'STAFF_BUSY', 'Staff currently has an active serving ticket');
    }

    // 3. Interactive Transaction: Raw SQL FIFO lock + Model update
    try {
      const result = await prisma.$transaction(async (tx) => {
        // Atomic FIFO lock with FOR UPDATE SKIP LOCKED (Master Part C §4)
        const rows = await tx.$queryRaw<Array<{ id: string }>>`
          SELECT "id" FROM "QueueTicket"
          WHERE "seriesId" = ${seriesId} AND "status" = 'WAITING'::"TicketStatus"
          ORDER BY "queueDate" ASC, "queueNumber" ASC
          LIMIT 1
          FOR UPDATE SKIP LOCKED;
        `;

        if (!rows || rows.length === 0) {
          throw new AppError(404, 'EMPTY_QUEUE', 'No waiting tickets available in this series');
        }

        const selectedId = rows[0].id;
        const now = clock.now();

        // Model API update (satisfies unique_active_staff_ticket constraint under concurrency)
        const updated = await tx.queueTicket.update({
          where: { id: selectedId },
          data: {
            status: TicketStatus.CALLED,
            handledByStaffId: staffId,
            calledAt: now,
          },
        });

        return {
          ticketId: updated.id,
          displayNumber: updated.displayNumber,
          status: updated.status,
          handledByStaffId: updated.handledByStaffId,
          calledAt: updated.calledAt?.toISOString() ?? now.toISOString(),
          serverNow: now.toISOString(),
        };
      });

      return result;
    } catch (error: unknown) {
      if (isStaffBusyError(error)) {
        throw new AppError(409, 'STAFF_BUSY', 'Staff currently has an active serving ticket');
      }
      throw error;
    }
  }

  /**
   * Starts unboxing verification for a CALLED ticket (F-03, AC-26, BR-03, BR-07)
   * Evaluation order:
   * 1) Resource existence (404)
   * 2) Series scope (403 FORBIDDEN_SERIES)
   * 3) Handler ownership (403 FORBIDDEN_NOT_HANDLER)
   * 4) State transition validity (400 INVALID_STATE_TRANSITION)
   * 5) Atomic guarded update
   */
  async startUnboxing(
    staffId: string,
    ticketId: string,
    clock: Clock = defaultClock,
  ): Promise<StartUnboxingResultDto> {
    // 1. Resource existence check (404)
    const ticket = await prisma.queueTicket.findUnique({
      where: { id: ticketId },
      select: {
        id: true,
        seriesId: true,
        status: true,
        handledByStaffId: true,
      },
    });

    if (!ticket) {
      throw new AppError(404, 'RESOURCE_NOT_FOUND', 'Ticket not found');
    }

    // 2. Series scope check (403 FORBIDDEN_SERIES)
    const assignment = await prisma.staffSeriesAssignment.findUnique({
      where: {
        staffId_seriesId: {
          staffId,
          seriesId: ticket.seriesId,
        },
      },
    });

    if (!assignment) {
      throw new AppError(403, 'FORBIDDEN_SERIES', 'Staff is not assigned to this series');
    }

    // 3. Handler ownership check: only if ticket already has a handler (403 FORBIDDEN_NOT_HANDLER)
    if (ticket.handledByStaffId !== null && ticket.handledByStaffId !== staffId) {
      throw new AppError(403, 'FORBIDDEN_NOT_HANDLER', 'Staff is not the handler of this ticket');
    }

    // 4. State transition validity check (400 INVALID_STATE_TRANSITION)
    if (!canTransition(ticket.status, 'START_UNBOXING')) {
      throw new AppError(
        400,
        'INVALID_STATE_TRANSITION',
        'Invalid ticket state transition: ticket must be in CALLED status to start unboxing',
      );
    }

    // 5. Atomic guarded update: single UPDATE ... WHERE id AND status AND handler
    const now = clock.now();
    const result = await prisma.queueTicket.updateMany({
      where: {
        id: ticketId,
        status: TicketStatus.CALLED,
        handledByStaffId: staffId,
      },
      data: {
        status: TicketStatus.UNBOXING,
        startedAt: now,
      },
    });

    if (result.count === 0) {
      throw new AppError(
        400,
        'INVALID_STATE_TRANSITION',
        'Invalid ticket state transition: concurrent state change detected',
      );
    }

    return {
      ticketId,
      status: TicketStatus.UNBOXING,
      startedAt: now.toISOString(),
    };
  }

  /**
   * Completes service for an UNBOXING ticket (F-03, AC-27, BR-03, BR-07)
   * Evaluation order:
   * 1) Resource existence (404)
   * 2) Series scope (403 FORBIDDEN_SERIES)
   * 3) Handler ownership (403 FORBIDDEN_NOT_HANDLER)
   * 4) State transition validity (400 INVALID_STATE_TRANSITION)
   * 5) Atomic guarded update
   */
  async complete(
    staffId: string,
    ticketId: string,
    clock: Clock = defaultClock,
  ): Promise<CompleteTicketResultDto> {
    // 1. Resource existence check (404)
    const ticket = await prisma.queueTicket.findUnique({
      where: { id: ticketId },
      select: {
        id: true,
        seriesId: true,
        status: true,
        handledByStaffId: true,
      },
    });

    if (!ticket) {
      throw new AppError(404, 'RESOURCE_NOT_FOUND', 'Ticket not found');
    }

    // 2. Series scope check (403 FORBIDDEN_SERIES)
    const assignment = await prisma.staffSeriesAssignment.findUnique({
      where: {
        staffId_seriesId: {
          staffId,
          seriesId: ticket.seriesId,
        },
      },
    });

    if (!assignment) {
      throw new AppError(403, 'FORBIDDEN_SERIES', 'Staff is not assigned to this series');
    }

    // 3. Handler ownership check: only if ticket already has a handler (403 FORBIDDEN_NOT_HANDLER)
    if (ticket.handledByStaffId !== null && ticket.handledByStaffId !== staffId) {
      throw new AppError(403, 'FORBIDDEN_NOT_HANDLER', 'Staff is not the handler of this ticket');
    }

    // 4. State transition validity check (400 INVALID_STATE_TRANSITION)
    if (!canTransition(ticket.status, 'COMPLETE')) {
      throw new AppError(
        400,
        'INVALID_STATE_TRANSITION',
        'Invalid ticket state transition: ticket must be in UNBOXING status to complete',
      );
    }

    // 5. Atomic guarded update: single UPDATE ... WHERE id AND status AND handler
    const now = clock.now();
    const result = await prisma.queueTicket.updateMany({
      where: {
        id: ticketId,
        status: TicketStatus.UNBOXING,
        handledByStaffId: staffId,
      },
      data: {
        status: TicketStatus.COMPLETED,
        completedAt: now,
      },
    });

    if (result.count === 0) {
      throw new AppError(
        400,
        'INVALID_STATE_TRANSITION',
        'Invalid ticket state transition: concurrent state change detected',
      );
    }

    return {
      ticketId,
      status: TicketStatus.COMPLETED,
      completedAt: now.toISOString(),
    };
  }

  /**
   * Marks a CALLED ticket as NO_SHOW after >= 120s elapsed from calledAt (F-06, AC-42..43, BR-08).
   * Deterministic evaluation order (EV-A04):
   * 1) Resource existence (404 RESOURCE_NOT_FOUND)
   * 2) Series scope (403 FORBIDDEN_SERIES)
   * 3) Handler ownership with null guard (403 FORBIDDEN_NOT_HANDLER)
   * 4) State transition validity (400 INVALID_STATE_TRANSITION)
   * 5) Server clock timeout validation >= 120s (400 NO_SHOW_WINDOW_NOT_EXPIRED)
   * 6) Atomic guarded update (id, status = CALLED, handledByStaffId = staffId)
   */
  async noShow(
    staffId: string,
    ticketId: string,
    clock: Clock = defaultClock,
  ): Promise<NoShowResultDto> {
    const ticket = await prisma.queueTicket.findUnique({
      where: { id: ticketId },
      select: {
        id: true,
        seriesId: true,
        displayNumber: true,
        status: true,
        handledByStaffId: true,
        calledAt: true,
      },
    });

    if (!ticket) {
      throw new AppError(404, 'RESOURCE_NOT_FOUND', 'Ticket not found');
    }

    const assignment = await prisma.staffSeriesAssignment.findUnique({
      where: {
        staffId_seriesId: {
          staffId,
          seriesId: ticket.seriesId,
        },
      },
    });

    if (!assignment) {
      throw new AppError(403, 'FORBIDDEN_SERIES', 'Staff is not assigned to this series');
    }

    if (ticket.handledByStaffId !== null && ticket.handledByStaffId !== staffId) {
      throw new AppError(403, 'FORBIDDEN_NOT_HANDLER', 'Staff is not the handler of this ticket');
    }

    if (!canTransition(ticket.status, 'NO_SHOW')) {
      throw new AppError(
        400,
        'INVALID_STATE_TRANSITION',
        'Invalid ticket state transition: ticket must be in CALLED status to mark as NO_SHOW',
      );
    }

    if (!ticket.calledAt) {
      throw new AppError(
        400,
        'INVALID_STATE_TRANSITION',
        'Invalid ticket state transition: missing calledAt timestamp',
      );
    }

    const now = clock.now();
    const elapsedMs = now.getTime() - ticket.calledAt.getTime();
    if (elapsedMs < NO_SHOW_WINDOW_MS) {
      const remainingSeconds = Math.ceil((NO_SHOW_WINDOW_MS - elapsedMs) / 1000);
      throw new AppError(
        400,
        'NO_SHOW_WINDOW_NOT_EXPIRED',
        'No-show window has not expired yet',
        { remainingSeconds },
      );
    }

    const result = await prisma.queueTicket.updateMany({
      where: {
        id: ticketId,
        status: TicketStatus.CALLED,
        handledByStaffId: staffId,
      },
      data: {
        status: TicketStatus.NO_SHOW,
        forfeitedAt: now,
      },
    });

    if (result.count === 0) {
      throw new AppError(
        400,
        'INVALID_STATE_TRANSITION',
        'Invalid ticket state transition: concurrent state change detected',
      );
    }

    return {
      id: ticket.id,
      displayNumber: ticket.displayNumber,
      status: TicketStatus.NO_SHOW,
      forfeitedAt: now.toISOString(),
    };
  }

  /**
   * Toggles series availability status (isActive) for an assigned BOX_MASTER (F-09, AC-46.1..46.5).
   * Deterministic evaluation order:
   * 1) Resource existence (404 RESOURCE_NOT_FOUND)
   * 2) Series assignment scope (403 FORBIDDEN_SERIES)
   * 3) Idempotent update on Series.isActive (200 OK)
   */
  async updateSeriesStatus(
    staffId: string,
    seriesId: string,
    isActive: boolean,
  ): Promise<SeriesStatusResultDto> {
    const existingSeries = await prisma.series.findUnique({
      where: { id: seriesId },
      select: {
        id: true,
        code: true,
        name: true,
      },
    });

    if (!existingSeries) {
      throw new AppError(404, 'RESOURCE_NOT_FOUND', 'Series not found');
    }

    const assignment = await prisma.staffSeriesAssignment.findUnique({
      where: {
        staffId_seriesId: {
          staffId,
          seriesId,
        },
      },
    });

    if (!assignment) {
      throw new AppError(403, 'FORBIDDEN_SERIES', 'Staff is not assigned to this series');
    }

    const updated = await prisma.series.update({
      where: { id: seriesId },
      data: { isActive },
      select: {
        id: true,
        code: true,
        name: true,
        isActive: true,
      },
    });

    return updated;
  }

  /**
   * Computes daily service analytics partitioned strictly by QueueTicket.queueDate (Asia/Bangkok)
   * for series assigned to the authenticated BOX_MASTER (F-08, AC-45.1..45.4).
   */
  async getDailyAnalytics(
    staffId: string,
    query: { date?: string; seriesId?: string },
    clock: Clock = defaultClock,
  ): Promise<DailyAnalyticsResultDto> {
    const targetDateStr = query.date ?? getQueueDate(clock.now());
    const targetQueueDate = new Date(`${targetDateStr}T00:00:00.000Z`);

    const assignments = await prisma.staffSeriesAssignment.findMany({
      where: { staffId },
      include: {
        series: {
          select: {
            id: true,
            code: true,
            name: true,
          },
        },
      },
      orderBy: {
        series: {
          code: 'asc',
        },
      },
    });

    let targetSeries = assignments.map((a) => a.series);

    if (query.seriesId) {
      const assignedMatch = targetSeries.find((s) => s.id === query.seriesId);
      if (!assignedMatch) {
        throw new AppError(403, 'FORBIDDEN_SERIES', 'Staff is not assigned to this series');
      }
      targetSeries = [assignedMatch];
    }

    if (targetSeries.length === 0) {
      return {
        date: targetDateStr,
        series: [],
      };
    }

    const tickets = await prisma.queueTicket.findMany({
      where: {
        seriesId: { in: targetSeries.map((s) => s.id) },
        queueDate: targetQueueDate,
      },
      select: {
        seriesId: true,
        status: true,
        createdAt: true,
        calledAt: true,
        startedAt: true,
        completedAt: true,
      },
    });

    const ticketsBySeries = new Map<string, typeof tickets>();
    for (const s of targetSeries) {
      ticketsBySeries.set(s.id, []);
    }
    for (const t of tickets) {
      ticketsBySeries.get(t.seriesId)?.push(t);
    }

    const series: SeriesDailyAnalyticsDto[] = targetSeries.map((s) => {
      const seriesTickets = ticketsBySeries.get(s.id) ?? [];
      const totalTickets = seriesTickets.length;

      let completedCount = 0;
      let cancelledCount = 0;
      let noShowCount = 0;
      let waitingCount = 0;

      let waitTimeTotalMs = 0;
      let calledCount = 0;

      let serviceTimeTotalMs = 0;
      let completedServiceCount = 0;

      for (const ticket of seriesTickets) {
        if (ticket.status === TicketStatus.COMPLETED) {
          completedCount++;
          if (ticket.startedAt && ticket.completedAt) {
            serviceTimeTotalMs += Math.max(
              0,
              ticket.completedAt.getTime() - ticket.startedAt.getTime(),
            );
            completedServiceCount++;
          }
        } else if (ticket.status === TicketStatus.CANCELLED) {
          cancelledCount++;
        } else if (ticket.status === TicketStatus.NO_SHOW) {
          noShowCount++;
        } else if (ticket.status === TicketStatus.WAITING) {
          waitingCount++;
        }

        if (ticket.calledAt) {
          waitTimeTotalMs += Math.max(0, ticket.calledAt.getTime() - ticket.createdAt.getTime());
          calledCount++;
        }
      }

      const avgWaitTimeSeconds =
        calledCount === 0 ? 0 : Math.round(waitTimeTotalMs / calledCount / 1000);
      const avgServiceTimeSeconds =
        completedServiceCount === 0
          ? 0
          : Math.round(serviceTimeTotalMs / completedServiceCount / 1000);
      const noShowDenominator = completedCount + noShowCount;
      const noShowRate =
        noShowDenominator === 0 ? 0 : Number((noShowCount / noShowDenominator).toFixed(2));

      return {
        seriesCode: s.code,
        seriesName: s.name,
        totalTickets,
        completedCount,
        cancelledCount,
        noShowCount,
        waitingCount,
        avgWaitTimeSeconds,
        avgServiceTimeSeconds,
        noShowRate,
      };
    });

    return {
      date: targetDateStr,
      series,
    };
  }
}

export const staffService = new StaffService();
