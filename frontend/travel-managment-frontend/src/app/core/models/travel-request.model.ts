import { Role } from './user.model';

export type RequestStatus =
  | 'DRAFT'
  | 'PENDING_MANAGER'
  | 'PENDING_FINANCE'
  | 'APPROVED'
  | 'REJECTED'
  | 'ONGOING'
  | 'COMPLETED'
  | 'REIMBURSEMENT_PENDING'
  | 'REIMBURSEMENT_REJECTED'
  | 'REIMBURSED'
  | 'CANCELLED';

export type PriorityLevel = 'Normal' | 'Urgent' | 'Critical';
export type TravelMode = 'Flight' | 'Train' | 'Bus';
export type ExpenseType = 'Food' | 'Hotel' | 'Transport' | 'Other';

export interface TimelineEntry {
  label: string;
  status: 'done' | 'current' | 'pending' | 'rejected';
  date?: string;
  comment?: string;
}

export interface ItineraryItem {
  id: number;
  date: string;
  activity?: string;
  time?: string;
  mode: TravelMode;
  source: string;
  destination: string;
  hotelName?: string;
  checkIn?: string;
  checkOut?: string;
  hotelDetails?: string;
}

export interface Expense {
  id: number;
  travelRequestId: number;
  type: ExpenseType;
  amount: number;
  date: string;
  billUrl?: string;
  billName?: string;
  notes?: string;
}

export interface TravelRequest {
  id: number;
  employeeId: number;
  employeeName: string;
  creatorRole: Role;
  source: string;
  destination: string;
  startDate: string;
  endDate: string;
  purpose: string;
  estimatedBudget: number;
  priority: 'Normal' | 'Urgent' | 'Critical';
  delegateManagerId?: number;
  status: RequestStatus;
  managerComment?: string;
  financeComment?: string;
  cancellationReason?: string;
  itinerary: ItineraryItem[];
  expenses: Expense[];
  totalExpense: number;
  timeline: TimelineEntry[];
  documents?: string[];
  actualBudget?: number;
  createdAt: string;
}

export interface Reimbursement {
  id: number;
  travelRequestId: number;
  category: string;
  amount: number;
  proofUrl: string;
  status: 'Pending' | 'Approved' | 'Rejected';
}
