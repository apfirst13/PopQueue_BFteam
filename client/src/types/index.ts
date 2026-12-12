export type Role = 'COLLECTOR' | 'BOX_MASTER';

export type TicketStatus = 'WAITING' | 'CALLED' | 'UNBOXING' | 'COMPLETED' | 'CANCELLED' | 'NO_SHOW';

export interface User {
  id: string;
  username: string;
  fullName: string;
  role: Role;
}

// POST /api/auth/login -> 200
export interface LoginResponse {
  data: {
    token: string;
    user: User;
  };
}

// POST /api/auth/logout -> 200
export interface LogoutResponse {
  data: {
    success: boolean;
  };
}

// GET /api/auth/me -> 200
export interface MeResponse {
  data: {
    id: string;
    username: string;
    fullName: string;
    role: Role;
    assignedSeries: Array<{
      id: string;
      code: string;
      name: string;
    }>;
  };
}

// GET /api/series -> 200
export interface SeriesDiscoveryItem {
  id: string;
  code: string;
  name: string;
  isActive: boolean;
  waitingCount: number;
}

export interface SeriesListResponse {
  data: SeriesDiscoveryItem[];
}

// POST /api/tickets/join -> 201
export interface JoinQueueResponse {
  data: {
    ticketId: string;
    displayNumber: string;
    queueNumber: number;
    queueDate: string;
    status: TicketStatus;
    seriesName: string;
    createdAt: string;
  };
}

// GET /api/tickets/my-ticket -> 200
export interface ActiveTicket {
  id: string;
  displayNumber: string;
  queueNumber: number;
  status: TicketStatus;
  waitingAhead: number;
  series: {
    id: string;
    code: string;
    name: string;
  };
  createdAt: string;
  calledAt: string | null;
  startedAt: string | null;
}

export interface MyTicketResponse {
  data: {
    ticket: ActiveTicket;
    tickets?: ActiveTicket[];
    serverNow?: string;
  };
}

// POST /api/tickets/:id/cancel -> 200
export interface CancelTicketResponse {
  data: {
    id: string;
    seriesId: string;
    displayNumber: string;
    status: TicketStatus;
    forfeitedAt: string;
  };
}

// GET /api/staff/tickets -> 200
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

export interface StaffTicketsResponse {
  data: {
    series: StaffSeriesQueueDto[];
    serverNow?: string;
  };
}

// PATCH /api/staff/series/:id/status -> 200
export interface UpdateSeriesStatusResponse {
  data: {
    id: string;
    code: string;
    name: string;
    isActive: boolean;
  };
}

// GET /api/staff/analytics -> 200 (F-08)
export interface SeriesAnalyticsDto {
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

export interface StaffAnalyticsResponse {
  data: {
    date: string;
    series: SeriesAnalyticsDto[];
  };
}

// POST /api/staff/call-next -> 200
export interface CallNextResponse {
  data: {
    ticketId: string;
    displayNumber: string;
    status: TicketStatus;
    handledByStaffId: string | null;
    calledAt: string;
    serverNow?: string;
  };
}

// POST /api/staff/tickets/:id/no-show -> 200
export interface NoShowTicketResponse {
  data: {
    id: string;
    displayNumber: string;
    status: TicketStatus;
    forfeitedAt: string;
  };
}

// POST /api/staff/tickets/:id/start-unboxing -> 200
export interface StartUnboxingResponse {
  data: {
    ticketId: string;
    status: TicketStatus;
    startedAt: string;
  };
}

// POST /api/staff/tickets/:id/complete -> 200
export interface CompleteTicketResponse {
  data: {
    ticketId: string;
    status: TicketStatus;
    completedAt: string;
  };
}

// GET /api/public/queue-board -> 200 (F-07)
export interface PublicNowServingItem {
  displayNumber: string;
  status: 'CALLED' | 'UNBOXING';
}

export interface PublicUpNextItem {
  queueNumber: number;
  displayNumber: string;
}

export interface PublicSeriesBoard {
  seriesCode: string;
  seriesName: string;
  isActive: boolean;
  nowServing: PublicNowServingItem[];
  upNext: PublicUpNextItem[];
  waitingCount: number;
}

export interface PublicQueueBoardResponse {
  data: {
    timestamp: string;
    boards: PublicSeriesBoard[];
  };
}

// Standard Error Envelope
export interface ApiErrorPayload {
  error: {
    code: string;
    message: string;
    details?: unknown;
  };
}
