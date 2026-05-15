// --- Enums (proper TS string enums so they work at runtime with z.nativeEnum) -

export enum Role {
  EMPLOYEE = 'EMPLOYEE',
  MANAGER = 'MANAGER',
  HR_ADMIN = 'HR_ADMIN',
  FINANCE = 'FINANCE',
}

export enum TravelType {
  DOMESTIC = 'DOMESTIC',
  INTERNATIONAL = 'INTERNATIONAL',
}

export enum TripType {
  ROUND_TRIP = 'ROUND_TRIP',
  MULTI_CITY = 'MULTI_CITY',
}

export enum TravelMode {
  FLIGHT = 'FLIGHT',
  TRAIN = 'TRAIN',
  CAR = 'CAR',
}

export enum TravelPurpose {
  CLIENT_MEETING = 'CLIENT_MEETING',
  CONFERENCE = 'CONFERENCE',
  TRAINING = 'TRAINING',
  DEPLOYMENT = 'DEPLOYMENT',
  AUDIT = 'AUDIT',
  EMERGENCY_SUPPORT = 'EMERGENCY_SUPPORT',
  OTHER = 'OTHER',
}

export enum HotelCategory {
  BUDGET = 'BUDGET',
  STANDARD = 'STANDARD',
  PREMIUM = 'PREMIUM',
}

export enum RequestStatus {
  DRAFT = 'DRAFT',
  PENDING_MANAGER = 'PENDING_MANAGER',
  PENDING_HR = 'PENDING_HR',
  PENDING_FINANCE = 'PENDING_FINANCE',
  APPROVED = 'APPROVED',
  REJECTED = 'REJECTED',
  CANCELLED = 'CANCELLED',
  CHANGES_REQUESTED = 'CHANGES_REQUESTED',
}

export enum ApprovalAction {
  APPROVE = 'APPROVE',
  REJECT = 'REJECT',
  REQUEST_CHANGES = 'REQUEST_CHANGES',
  ESCALATE = 'ESCALATE',
}

export enum ApprovalLevel {
  MANAGER = 'MANAGER',
  HR = 'HR',
  FINANCE = 'FINANCE',
}

export enum ExpenseStatus {
  DRAFT = 'DRAFT',
  SUBMITTED = 'SUBMITTED',
  MANAGER_APPROVED = 'MANAGER_APPROVED',
  FINANCE_APPROVED = 'FINANCE_APPROVED',
  REIMBURSED = 'REIMBURSED',
  REJECTED = 'REJECTED',
}

export enum ExpenseCategory {
  TRAVEL_TICKETS = 'TRAVEL_TICKETS',
  ACCOMMODATION = 'ACCOMMODATION',
  MEALS = 'MEALS',
  LOCAL_TRANSPORT = 'LOCAL_TRANSPORT',
  MISCELLANEOUS = 'MISCELLANEOUS',
}

export enum DocumentType {
  PASSPORT = 'PASSPORT',
  VISA = 'VISA',
  TICKET = 'TICKET',
  HOTEL_INVOICE = 'HOTEL_INVOICE',
  RECEIPT = 'RECEIPT',
  OTHER = 'OTHER',
}

// --- Interfaces --------------------------------------------------------------

export interface User {
  id: string
  employeeId: string
  email: string
  firstName: string
  lastName: string
  role: Role
  department?: string
  managerId?: string
  manager?: Pick<User, 'id' | 'firstName' | 'lastName' | 'email'>
}

export interface TravelRequest {
  id: string
  employeeId: string
  employee?: Pick<User, 'id' | 'firstName' | 'lastName' | 'email' | 'department'>
  travelType: TravelType
  tripType: TripType
  destinations: string[]
  startDate: string
  endDate: string
  durationDays?: number
  purpose: TravelPurpose
  purposeDetails?: string
  projectId?: string
  projectName?: string
  costCenter?: string
  travelMode: TravelMode
  accommodationReq: boolean
  hotelCategory?: HotelCategory
  estimatedBudget: number | string
  advanceRequired?: boolean
  passportExpiry?: string
  visaStatus?: string
  status: RequestStatus
  rejectionReason?: string
  changesRequested?: string
  createdAt: string
  updatedAt: string
  approvals?: Approval[]
  documents?: TravelDocument[]
  expenseClaim?: ExpenseClaim
}

export interface Approval {
  id: string
  requestId: string
  request?: TravelRequest
  approverId: string
  approver?: Pick<User, 'id' | 'firstName' | 'lastName' | 'role'>
  level: ApprovalLevel
  action?: ApprovalAction | null
  comments?: string | null
  actedAt?: string | null
  createdAt: string
}

export interface TravelDocument {
  id: string
  requestId: string
  type: DocumentType
  fileName: string
  filePath: string
  mimeType: string
  sizeBytes: number
  uploadedAt: string
}

export interface ExpenseClaim {
  id: string
  requestId: string
  request?: Pick<TravelRequest, 'id' | 'destinations' | 'startDate' | 'endDate'>
  employeeId: string
  employee?: Pick<User, 'id' | 'firstName' | 'lastName' | 'email'>
  status: ExpenseStatus
  totalAmount: number | string
  currency: string
  submittedAt?: string | null
  createdAt: string
  updatedAt: string
  items?: ExpenseItem[]
}

export interface ExpenseItem {
  id: string
  claimId: string
  category: ExpenseCategory
  description: string
  amount: number | string
  currency: string
  receiptPath?: string | null
  incurredAt: string
}

// --- Dashboard API response types (matching backend service returns) ----------

export interface EmployeeDashboard {
  requestCounts: Partial<Record<RequestStatus, number>>
  totalRequests: number
  upcomingTrips: Pick<TravelRequest, 'id' | 'destinations' | 'startDate' | 'endDate' | 'status' | 'travelType'>[]
  recentExpenses: Pick<ExpenseClaim, 'id' | 'status' | 'totalAmount' | 'currency' | 'createdAt'>[]
}

export interface ManagerDashboard {
  pendingApprovals: (Approval & { request: TravelRequest & { employee: Pick<User, 'firstName' | 'lastName' | 'department'> } })[]
  teamStatusCounts: Partial<Record<RequestStatus, number>>
  totalTeamApprovedBudget: number | string
}

export interface HrDashboard {
  statusCounts: Partial<Record<RequestStatus, number>>
  pendingHrCount: number
  byTravelType: Partial<Record<TravelType, number>>
  recentRequests: (TravelRequest & { employee: Pick<User, 'firstName' | 'lastName' | 'department'> })[]
}

export interface FinanceDashboard {
  pendingFinanceApprovals: number
  expenseByStatus: Partial<Record<ExpenseStatus, { count: number; total: string | null }>>
  totalApprovedBudget: number | string
  totalApprovedTrips: number
  pendingClaims: (ExpenseClaim & { employee: Pick<User, 'firstName' | 'lastName'> })[]
}
