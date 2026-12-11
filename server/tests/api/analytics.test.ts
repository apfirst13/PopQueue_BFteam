import { describe, it, expect, beforeEach, afterAll } from 'vitest';
import request from 'supertest';
import { TicketStatus } from '@prisma/client';
import { app, createApp } from '../../src/app.js';
import { prisma } from '../../src/config/db.js';
import { FakeClock } from '../../src/utils/clock.js';
import { resetQueueState } from '../helpers/queue-helper.js';
import { signTestToken, getAuthHeader } from '../helpers/auth-helper.js';

describe('Daily Service Analytics API: GET /api/staff/analytics (F-08, AC-45.1..45.4)', () => {
  beforeEach(async () => {
    await resetQueueState();
  });

  afterAll(async () => {
    await resetQueueState();
  });

  it('TEST-45A (AC-45.1, AC-45.3): aggregates daily ticket counts and exact KPI formulas for assigned series (including default clock date)', async () => {
    const staffCry = await prisma.user.findUniqueOrThrow({ where: { username: 'staff_crybaby' } });
    const collector1 = await prisma.user.findUniqueOrThrow({ where: { username: 'collector1' } });
    const collector2 = await prisma.user.findUniqueOrThrow({ where: { username: 'collector2' } });
    const crySeries = await prisma.series.findUniqueOrThrow({ where: { code: 'CRY' } });

    const staffToken = signTestToken(staffCry.id, staffCry.role, staffCry.tokenVersion);
    const targetQueueDate = new Date('2026-11-24T00:00:00.000Z');
    const baseCreatedAt = new Date('2026-11-24T03:00:00.000Z');

    const rows = [];
    let qNum = 1;

    // 18 COMPLETED tickets: wait = 342s, service = 185s
    for (let i = 0; i < 18; i++) {
      const createdAt = new Date(baseCreatedAt.getTime() + i * 1000);
      const calledAt = new Date(createdAt.getTime() + 342 * 1000);
      const startedAt = new Date(calledAt.getTime() + 18 * 1000);
      const completedAt = new Date(startedAt.getTime() + 185 * 1000);
      rows.push({
        userId: collector1.id,
        seriesId: crySeries.id,
        handledByStaffId: staffCry.id,
        queueDate: targetQueueDate,
        queueNumber: qNum,
        displayNumber: `CRY-${String(qNum).padStart(3, '0')}`,
        status: TicketStatus.COMPLETED,
        createdAt,
        calledAt,
        startedAt,
        completedAt,
      });
      qNum++;
    }

    // 2 NO_SHOW tickets: wait = 342s
    for (let i = 0; i < 2; i++) {
      const createdAt = new Date(baseCreatedAt.getTime() + (20 + i) * 1000);
      const calledAt = new Date(createdAt.getTime() + 342 * 1000);
      const forfeitedAt = new Date(calledAt.getTime() + 125 * 1000);
      rows.push({
        userId: collector1.id,
        seriesId: crySeries.id,
        handledByStaffId: staffCry.id,
        queueDate: targetQueueDate,
        queueNumber: qNum,
        displayNumber: `CRY-${String(qNum).padStart(3, '0')}`,
        status: TicketStatus.NO_SHOW,
        createdAt,
        calledAt,
        forfeitedAt,
      });
      qNum++;
    }

    // 3 CANCELLED tickets (never called; excluded from noShowRate denominator)
    for (let i = 0; i < 3; i++) {
      const createdAt = new Date(baseCreatedAt.getTime() + (30 + i) * 1000);
      const forfeitedAt = new Date(createdAt.getTime() + 60 * 1000);
      rows.push({
        userId: collector1.id,
        seriesId: crySeries.id,
        queueDate: targetQueueDate,
        queueNumber: qNum,
        displayNumber: `CRY-${String(qNum).padStart(3, '0')}`,
        status: TicketStatus.CANCELLED,
        createdAt,
        forfeitedAt,
      });
      qNum++;
    }

    // 2 WAITING tickets (distinct collectors per BR-02 v2 partial unique index)
    for (const user of [collector1, collector2]) {
      rows.push({
        userId: user.id,
        seriesId: crySeries.id,
        queueDate: targetQueueDate,
        queueNumber: qNum,
        displayNumber: `CRY-${String(qNum).padStart(3, '0')}`,
        status: TicketStatus.WAITING,
        createdAt: new Date(baseCreatedAt.getTime() + 40 * 1000),
      });
      qNum++;
    }

    await prisma.queueTicket.createMany({ data: rows });

    // Query with explicit date
    const res = await request(app)
      .get('/api/staff/analytics?date=2026-11-24')
      .set(getAuthHeader(staffToken));

    expect(res.status).toBe(200);
    expect(Object.keys(res.body)).toEqual(['data']);
    expect(res.body.data).toEqual({
      date: '2026-11-24',
      series: [
        {
          seriesCode: 'CRY',
          seriesName: crySeries.name,
          totalTickets: 25,
          completedCount: 18,
          cancelledCount: 3,
          noShowCount: 2,
          waitingCount: 2,
          avgWaitTimeSeconds: 342,
          avgServiceTimeSeconds: 185,
          noShowRate: 0.1,
        },
      ],
    });

    // Query omitting date defaults to getQueueDate(clock.now()) in Asia/Bangkok
    const fakeClock = new FakeClock(new Date('2026-11-24T10:30:00+07:00'));
    const appWithClock = createApp({ clock: fakeClock });

    const defaultDateRes = await request(appWithClock)
      .get('/api/staff/analytics')
      .set(getAuthHeader(staffToken));

    expect(defaultDateRes.status).toBe(200);
    expect(defaultDateRes.body.data.date).toBe('2026-11-24');
    expect(defaultDateRes.body.data.series[0].totalTickets).toBe(25);
    expect(defaultDateRes.body.data.series[0].noShowRate).toBe(0.1);
  });

  it('TEST-45B (AC-45.2, CF-07): enforces 401 UNAUTHENTICATED, 403 FORBIDDEN_ROLE, 403 FORBIDDEN_SERIES, and assigned-series isolation', async () => {
    const collector1 = await prisma.user.findUniqueOrThrow({ where: { username: 'collector1' } });
    const staffCry = await prisma.user.findUniqueOrThrow({ where: { username: 'staff_crybaby' } });
    const staffLab = await prisma.user.findUniqueOrThrow({ where: { username: 'staff_labubu' } });
    const crySeries = await prisma.series.findUniqueOrThrow({ where: { code: 'CRY' } });
    const labSeries = await prisma.series.findUniqueOrThrow({ where: { code: 'LAB' } });

    const collectorToken = signTestToken(collector1.id, collector1.role, collector1.tokenVersion);
    const staffCryToken = signTestToken(staffCry.id, staffCry.role, staffCry.tokenVersion);
    const staffLabToken = signTestToken(staffLab.id, staffLab.role, staffLab.tokenVersion);

    // Seed 1 ticket in LAB to verify staff_crybaby never sees LAB data
    await prisma.queueTicket.create({
      data: {
        userId: collector1.id,
        seriesId: labSeries.id,
        queueDate: new Date('2026-11-24T00:00:00.000Z'),
        queueNumber: 1,
        displayNumber: 'LAB-001',
        status: TicketStatus.WAITING,
      },
    });

    // 1) No Authorization header -> 401 UNAUTHENTICATED
    const unauthRes = await request(app).get('/api/staff/analytics?date=2026-11-24');
    expect(unauthRes.status).toBe(401);
    expect(unauthRes.body.error.code).toBe('UNAUTHENTICATED');

    // 2) Collector JWT -> 403 FORBIDDEN_ROLE
    const collectorRes = await request(app)
      .get('/api/staff/analytics?date=2026-11-24')
      .set(getAuthHeader(collectorToken));
    expect(collectorRes.status).toBe(403);
    expect(collectorRes.body.error.code).toBe('FORBIDDEN_ROLE');

    // 3) staff_labubu requesting unassigned CRY series -> 403 FORBIDDEN_SERIES
    const forbiddenSeriesRes = await request(app)
      .get(`/api/staff/analytics?date=2026-11-24&seriesId=${crySeries.id}`)
      .set(getAuthHeader(staffLabToken));
    expect(forbiddenSeriesRes.status).toBe(403);
    expect(forbiddenSeriesRes.body.error.code).toBe('FORBIDDEN_SERIES');

    // 4) staff_crybaby requesting without seriesId -> sees ONLY CRY (never LAB)
    const cryOnlyRes = await request(app)
      .get('/api/staff/analytics?date=2026-11-24')
      .set(getAuthHeader(staffCryToken));
    expect(cryOnlyRes.status).toBe(200);
    expect(cryOnlyRes.body.data.series.map((s: { seriesCode: string }) => s.seriesCode)).toEqual(['CRY']);

    // 5) staff_labubu requesting assigned LAB seriesId explicitly -> 200 OK
    const labAllowedRes = await request(app)
      .get(`/api/staff/analytics?date=2026-11-24&seriesId=${labSeries.id}`)
      .set(getAuthHeader(staffLabToken));
    expect(labAllowedRes.status).toBe(200);
    expect(labAllowedRes.body.data.series).toHaveLength(1);
    expect(labAllowedRes.body.data.series[0].seriesCode).toBe('LAB');
    expect(labAllowedRes.body.data.series[0].waitingCount).toBe(1);
  });

  it('TEST-45C (AC-45.3): returns 200 with zeroed metrics and zero-division safety on empty date and uncalled-only tickets', async () => {
    const staffCry = await prisma.user.findUniqueOrThrow({ where: { username: 'staff_crybaby' } });
    const collector1 = await prisma.user.findUniqueOrThrow({ where: { username: 'collector1' } });
    const crySeries = await prisma.series.findUniqueOrThrow({ where: { code: 'CRY' } });
    const staffToken = signTestToken(staffCry.id, staffCry.role, staffCry.tokenVersion);

    // 1) Completely empty date
    const emptyRes = await request(app)
      .get('/api/staff/analytics?date=2026-01-01')
      .set(getAuthHeader(staffToken));

    expect(emptyRes.status).toBe(200);
    expect(emptyRes.body.data).toEqual({
      date: '2026-01-01',
      series: [
        {
          seriesCode: 'CRY',
          seriesName: crySeries.name,
          totalTickets: 0,
          completedCount: 0,
          cancelledCount: 0,
          noShowCount: 0,
          waitingCount: 0,
          avgWaitTimeSeconds: 0,
          avgServiceTimeSeconds: 0,
          noShowRate: 0,
        },
      ],
    });

    // 2) Only CANCELLED + WAITING tickets (denominators for averages & noShowRate are 0)
    await prisma.queueTicket.createMany({
      data: [
        {
          userId: collector1.id,
          seriesId: crySeries.id,
          queueDate: new Date('2026-01-02T00:00:00.000Z'),
          queueNumber: 1,
          displayNumber: 'CRY-001',
          status: TicketStatus.CANCELLED,
          forfeitedAt: new Date('2026-01-02T04:00:00.000Z'),
        },
        {
          userId: collector1.id,
          seriesId: crySeries.id,
          queueDate: new Date('2026-01-02T00:00:00.000Z'),
          queueNumber: 2,
          displayNumber: 'CRY-002',
          status: TicketStatus.WAITING,
        },
      ],
    });

    const zeroDenomRes = await request(app)
      .get('/api/staff/analytics?date=2026-01-02')
      .set(getAuthHeader(staffToken));

    expect(zeroDenomRes.status).toBe(200);
    expect(zeroDenomRes.body.data.series[0]).toMatchObject({
      totalTickets: 2,
      completedCount: 0,
      cancelledCount: 1,
      noShowCount: 0,
      waitingCount: 1,
      avgWaitTimeSeconds: 0,
      avgServiceTimeSeconds: 0,
      noShowRate: 0,
    });
  });

  it('TEST-45D (AC-45.1, AC-45.3): strictly partitions by queueDate (not createdAt) and matches hand-calculated averages and active status totals', async () => {
    const staffCry = await prisma.user.findUniqueOrThrow({ where: { username: 'staff_crybaby' } });
    const collector1 = await prisma.user.findUniqueOrThrow({ where: { username: 'collector1' } });
    const collector2 = await prisma.user.findUniqueOrThrow({ where: { username: 'collector2' } });
    const crySeries = await prisma.series.findUniqueOrThrow({ where: { code: 'CRY' } });
    const staffToken = signTestToken(staffCry.id, staffCry.role, staffCry.tokenVersion);

    // Date A: 2026-12-10
    // - Ticket 1 COMPLETED: wait 100s, service 200s
    // - Ticket 2 COMPLETED: wait 300s, service 400s
    // - Ticket 3 NO_SHOW: wait 200s
    // - Ticket 4 CALLED (active): wait 600s -> total called = 4 -> avgWait = (100+300+200+600)/4 = 300s
    //   avgService (COMPLETED only = 2) = (200+400)/2 = 300s
    //   noShowRate = 1 / (2 + 1) = 0.33
    //   totalTickets = 4 (includes CALLED)
    const tBase = new Date('2026-12-10T10:00:00.000Z');
    await prisma.queueTicket.createMany({
      data: [
        {
          userId: collector1.id,
          seriesId: crySeries.id,
          handledByStaffId: staffCry.id,
          queueDate: new Date('2026-12-10T00:00:00.000Z'),
          queueNumber: 1,
          displayNumber: 'CRY-001',
          status: TicketStatus.COMPLETED,
          createdAt: tBase,
          calledAt: new Date(tBase.getTime() + 100_000),
          startedAt: new Date(tBase.getTime() + 120_000),
          completedAt: new Date(tBase.getTime() + 320_000),
        },
        {
          userId: collector1.id,
          seriesId: crySeries.id,
          handledByStaffId: staffCry.id,
          queueDate: new Date('2026-12-10T00:00:00.000Z'),
          queueNumber: 2,
          displayNumber: 'CRY-002',
          status: TicketStatus.COMPLETED,
          createdAt: tBase,
          calledAt: new Date(tBase.getTime() + 300_000),
          startedAt: new Date(tBase.getTime() + 310_000),
          completedAt: new Date(tBase.getTime() + 710_000),
        },
        {
          userId: collector1.id,
          seriesId: crySeries.id,
          handledByStaffId: staffCry.id,
          queueDate: new Date('2026-12-10T00:00:00.000Z'),
          queueNumber: 3,
          displayNumber: 'CRY-003',
          status: TicketStatus.NO_SHOW,
          createdAt: tBase,
          calledAt: new Date(tBase.getTime() + 200_000),
          forfeitedAt: new Date(tBase.getTime() + 330_000),
        },
        {
          userId: collector2.id,
          seriesId: crySeries.id,
          handledByStaffId: staffCry.id,
          queueDate: new Date('2026-12-10T00:00:00.000Z'),
          queueNumber: 4,
          displayNumber: 'CRY-004',
          status: TicketStatus.CALLED,
          createdAt: tBase,
          calledAt: new Date(tBase.getTime() + 600_000),
        },
        // Date B: 2026-12-11 (createdAt is 2026-12-10T17:30:00Z = 2026-12-11 00:30 ICT)
        // Must NOT leak into 2026-12-10 results even though UTC date of createdAt is 2026-12-10!
        {
          userId: collector1.id,
          seriesId: crySeries.id,
          handledByStaffId: staffCry.id,
          queueDate: new Date('2026-12-11T00:00:00.000Z'),
          queueNumber: 1,
          displayNumber: 'CRY-001',
          status: TicketStatus.COMPLETED,
          createdAt: new Date('2026-12-10T17:30:00.000Z'),
          calledAt: new Date('2026-12-10T17:31:00.000Z'),
          startedAt: new Date('2026-12-10T17:31:30.000Z'),
          completedAt: new Date('2026-12-10T17:33:00.000Z'),
        },
      ],
    });

    const dec10Res = await request(app)
      .get('/api/staff/analytics?date=2026-12-10')
      .set(getAuthHeader(staffToken));

    expect(dec10Res.status).toBe(200);
    expect(dec10Res.body.data.series[0]).toEqual({
      seriesCode: 'CRY',
      seriesName: crySeries.name,
      totalTickets: 4,
      completedCount: 2,
      cancelledCount: 0,
      noShowCount: 1,
      waitingCount: 0,
      avgWaitTimeSeconds: 300,
      avgServiceTimeSeconds: 300,
      noShowRate: 0.33,
    });

    const dec11Res = await request(app)
      .get('/api/staff/analytics?date=2026-12-11')
      .set(getAuthHeader(staffToken));

    expect(dec11Res.status).toBe(200);
    expect(dec11Res.body.data.series[0]).toEqual({
      seriesCode: 'CRY',
      seriesName: crySeries.name,
      totalTickets: 1,
      completedCount: 1,
      cancelledCount: 0,
      noShowCount: 0,
      waitingCount: 0,
      avgWaitTimeSeconds: 60,
      avgServiceTimeSeconds: 90,
      noShowRate: 0,
    });
  });

  it('TEST-45E (AC-45.4): rejects malformed or impossible calendar dates and non-UUID seriesId with 400 VALIDATION_ERROR', async () => {
    const staffCry = await prisma.user.findUniqueOrThrow({ where: { username: 'staff_crybaby' } });
    const staffToken = signTestToken(staffCry.id, staffCry.role, staffCry.tokenVersion);

    const invalidQueries = [
      'date=invalid',
      'date=2026-99-99',
      'date=2026-13-45',
      'date=2026-02-31',
      'date=2026-1-5',
      'seriesId=not-a-valid-uuid',
    ];

    for (const qs of invalidQueries) {
      const res = await request(app)
        .get(`/api/staff/analytics?${qs}`)
        .set(getAuthHeader(staffToken));

      expect(res.status, `Expected 400 for query "${qs}"`).toBe(400);
      expect(Object.keys(res.body)).toEqual(['error']);
      expect(res.body.error.code).toBe('VALIDATION_ERROR');
      expect(res.body.error.statusCode).toBe(400);
    }
  });
});
