import { Injectable, inject } from '@angular/core';

import { HttpClient } from '@angular/common/http';

import { map, Observable, tap } from 'rxjs';

import {
  ItineraryItem,
  Reimbursement,
  RequestStatus,
  TravelRequest,
} from '../../core/models/travel-request.model';
import { AuthService } from './auth.service';
import { environment } from '../../../environments/environment';
import { normalizeExpenseArray, sumExpenses } from '../utils/expense.utils';

export interface TravelRequestPayload {
  source: string;
  destination: string;
  startDate: string;
  endDate: string;
  purpose: string;
  estimatedBudget: number;
  status: RequestStatus;
  employeeId?: number;
  employeeName?: string;
  creatorRole?: string;
}

type TravelRequestListResponse =
  | TravelRequest[]
  | { data?: TravelRequest[]; $values?: TravelRequest[] };
type TravelRequestMutationResponse = TravelRequest | { message?: string };
type NormalizableTravelRequest = Partial<Omit<TravelRequest, 'creatorRole'>> & {
  creatorRole?: string;
};

@Injectable({
  providedIn: 'root',
})
export class TravelService {
  private http = inject(HttpClient);
  private authService = inject(AuthService);

  private apiUrl = `${environment.apiBaseUrl}/travel`;
  private requests: TravelRequest[] = [];
  private reimbursements: Reimbursement[] = [];

  // GET ALL REQUESTS
  getAllRequests(): Observable<TravelRequest[]> {
    return this.http.get<TravelRequestListResponse>(this.apiUrl).pipe(
      map((response) => this.toRequestArray(response)),
      tap((requests) =>
        requests.forEach((request) => this.upsertRequest(request)),
      ),
    );
  }

  refreshAllRequests(): Observable<TravelRequest[]> {
    return this.getAllRequests();
  }

  getPendingFinanceRequestsFromBackend(): Observable<TravelRequest[]> {
    return this.getAllRequests().pipe(
      map((requests) =>
        requests.filter((request) => request.status === 'PENDING_FINANCE'),
      ),
    );
  }

  getPendingReimbursementRequestsFromBackend(): Observable<TravelRequest[]> {
    return this.getAllRequests().pipe(
      map((requests) =>
        requests.filter(
          (request) => request.status === 'REIMBURSEMENT_PENDING',
        ),
      ),
    );
  }

  getEmployeeRequestsFromBackend(): Observable<TravelRequest[]> {
    const userId = this.getCurrentUserId();

    return this.getAllRequests().pipe(
      map((requests) => {
        if (!userId) {
          return requests;
        }

        const employeeRequests = requests.filter(
          (request) => Number(request.employeeId) === userId,
        );
        return employeeRequests.length > 0 ? employeeRequests : requests;
      }),
      tap((requests) => {
        this.requests = requests;
      }),
    );
  }

  // GET REQUEST BY ID
  getRequestById(id: number): TravelRequest & Observable<TravelRequest> {
    const cachedRequest = this.getCachedRequest(id);
    const request$ = this.http.get<TravelRequest>(`${this.apiUrl}/${id}`).pipe(
      map((request) => this.normalizeRequest(request)),
      tap((request) => this.upsertRequest(request)),
    );

    return Object.assign(cachedRequest, {
      subscribe: request$.subscribe.bind(request$),
      pipe: request$.pipe.bind(request$),
    }) as TravelRequest & Observable<TravelRequest>;
  }

  createRequest(data: TravelRequestPayload): Observable<TravelRequest> {
    return this.http
      .post<TravelRequestMutationResponse>(this.apiUrl, data)
      .pipe(
        map((response) => this.toMutationRequest(response, data)),
        tap((request) => this.upsertRequest(request)),
      );
  }

  updateRequest(
    id: number,
    data: Partial<TravelRequestPayload> | Partial<TravelRequest>,
  ): Observable<TravelRequest> {
    return this.http
      .put<TravelRequestMutationResponse>(`${this.apiUrl}/${id}`, data)
      .pipe(
        map((response) => this.toMutationRequest(response, data, id)),
        tap((request) => this.upsertRequest(request)),
      );
  }

  // DELETE REQUEST
  deleteRequest(id: number): Observable<any> {
    return this.http.delete(`${this.apiUrl}/${id}`);
  }

  // MANAGER APPROVAL
  approveByManager(id: number, comment: string): Observable<any> {
    return this.http
      .put(`${this.apiUrl}/${id}/approve`, JSON.stringify(comment), {
        headers: { 'Content-Type': 'application/json' },
      })
      .pipe(
        tap(() => {
          this.updateCachedStatus(id, 'PENDING_FINANCE');
          const req = this.getCachedRequest(id);
          req.managerComment = comment;
        }),
      );
  }

  // MANAGER REJECT
  rejectByManager(id: number, comment: string): Observable<any> {
    return this.http
      .put(`${this.apiUrl}/${id}/reject`, JSON.stringify(comment), {
        headers: { 'Content-Type': 'application/json' },
      })
      .pipe(
        tap(() => {
          this.updateCachedStatus(id, 'REJECTED');
          const req = this.getCachedRequest(id);
          req.managerComment = comment;
        }),
      );
  }

  // FINANCE APPROVAL
  approveByFinance(id: number, comment: string): Observable<any> {
    return this.http
      .put(`${this.apiUrl}/${id}/approve`, JSON.stringify(comment), {
        headers: { 'Content-Type': 'application/json' },
      })
      .pipe(
        tap(() => {
          this.updateCachedStatus(id, 'APPROVED');
          const req = this.getCachedRequest(id);
          req.financeComment = comment;
        }),
      );
  }

  // FINANCE REJECT
  rejectByFinance(id: number, comment: string): Observable<any> {
    return this.http
      .put(`${this.apiUrl}/${id}/reject`, JSON.stringify(comment), {
        headers: { 'Content-Type': 'application/json' },
      })
      .pipe(
        tap(() => {
          this.updateCachedStatus(id, 'REJECTED');
          const req = this.getCachedRequest(id);
          req.financeComment = comment;
        }),
      );
  }

  getEmployeeRequests(): TravelRequest[] {
    const userId = this.getCurrentUserId();
    return this.requests.filter(
      (request) => !userId || request.employeeId === userId,
    );
  }

  getActiveEmployeeRequests(): TravelRequest[] {
    return this.getEmployeeRequests().filter(
      (request) =>
        !['COMPLETED', 'REIMBURSEMENT_PENDING', 'REIMBURSED'].includes(
          request.status,
        ),
    );
  }

  getTravelHistory(): TravelRequest[] {
    return this.getEmployeeRequests().filter((request) =>
      [
        'COMPLETED',
        'REIMBURSEMENT_PENDING',
        'REIMBURSEMENT_REJECTED',
        'REIMBURSED',
      ].includes(request.status),
    );
  }

  getPendingManagerRequests(): TravelRequest[] {
    return this.requests.filter(
      (request) => request.status === 'PENDING_MANAGER',
    );
  }

  getPendingFinanceRequests(): TravelRequest[] {
    return this.requests.filter(
      (request) => request.status === 'PENDING_FINANCE',
    );
  }

  getPendingReimbursementRequests(): TravelRequest[] {
    return this.requests.filter(
      (request) => request.status === 'REIMBURSEMENT_PENDING',
    );
  }

  getTeamRequests(managerId: number): TravelRequest[] {
    return this.requests.filter(
      (request) => request.delegateManagerId === managerId,
    );
  }

  getTeamRequestsFromBackend(managerId: number): Observable<TravelRequest[]> {
    return this.getAllRequests().pipe(
      map((requests) =>
        requests.filter((request) => request.delegateManagerId === managerId),
      ),
    );
  }

  completeTrip(requestId: number): void {
    this.updateCachedStatus(requestId, 'COMPLETED');
  }

  canAddItinerary(requestId: number): boolean {
    return ['APPROVED', 'ONGOING'].includes(
      this.getCachedRequest(requestId).status,
    );
  }

  cancelRequest(requestId: number, reason: string): void {
    const request = this.getCachedRequest(requestId);
    request.status = 'CANCELLED';
    request.cancellationReason = reason;
  }

  getReimbursements(): Reimbursement[] {
    return this.reimbursements;
  }

  addReimbursement(reimbursement: Reimbursement): void {
    this.reimbursements.push({
      ...reimbursement,
      id: reimbursement.id || Date.now(),
      status: reimbursement.status || 'Pending',
    });
  }

  approveReimbursement(
    requestId: number,
    comment: string = '',
  ): Observable<any> {
    return this.http
      .put(`${this.apiUrl}/${requestId}/approve`, JSON.stringify(comment), {
        headers: { 'Content-Type': 'application/json' },
      })
      .pipe(
        tap(() => {
          this.updateCachedStatus(requestId, 'REIMBURSED');
          const req = this.getCachedRequest(requestId);
          req.financeComment = comment;
        }),
      );
  }

  rejectReimbursement(
    requestId: number,
    comment: string = '',
  ): Observable<any> {
    return this.http
      .put(`${this.apiUrl}/${requestId}/reject`, JSON.stringify(comment), {
        headers: { 'Content-Type': 'application/json' },
      })
      .pipe(
        tap(() => {
          this.updateCachedStatus(requestId, 'REIMBURSEMENT_REJECTED');
          const req = this.getCachedRequest(requestId);
          req.financeComment = comment;
        }),
      );
  }

  submitReimbursement(id: number) {
    return this.http.post(
      `${this.apiUrl}/submit-reimbursement/${id}`,
      {},
      { responseType: 'text' }
    );
  }

  getStatusLabel(status: RequestStatus | string): string {
    const labels: Record<RequestStatus, string> = {
      DRAFT: 'Draft',
      PENDING_MANAGER: 'Pending Manager',
      PENDING_FINANCE: 'Pending Finance',
      APPROVED: 'Approved',
      REJECTED: 'Rejected',
      ONGOING: 'Ongoing',
      COMPLETED: 'Completed',
      REIMBURSEMENT_PENDING: 'Reimbursement Pending',
      REIMBURSEMENT_REJECTED: 'Reimbursement Rejected',
      REIMBURSED: 'Reimbursed',
      CANCELLED: 'Cancelled',
    };

    return labels[status as RequestStatus] || status;
  }

  private upsertRequest(request: TravelRequest): void {
    const normalizedRequest = this.normalizeRequest(request);
    const index = this.requests.findIndex(
      (item) => item.id === normalizedRequest.id,
    );

    if (index > -1) {
      this.requests[index] = normalizedRequest;
      return;
    }

    this.requests.push(normalizedRequest);
  }

  private getCachedRequest(id: number): TravelRequest {
    let request = this.requests.find((item) => item.id === id);

    if (!request) {
      request = this.createEmptyRequest(id);
      this.requests.push(request);
    }

    return request;
  }

  private createEmptyRequest(id: number): TravelRequest {
    return {
      id,
      employeeId: 0,
      employeeName: '',
      creatorRole: 'Employee',
      source: '',
      destination: '',
      startDate: '',
      endDate: '',
      purpose: '',
      estimatedBudget: 0,
      priority: 'Normal',
      status: 'DRAFT',
      itinerary: [],
      expenses: [],
      totalExpense: 0,
      timeline: [],
      createdAt: new Date().toISOString(),
    };
  }

  private normalizeRequest(request: NormalizableTravelRequest): TravelRequest {
    return {
      ...request,
      delegateManagerId: request.delegateManagerId || (request as any).managerId || (request as any).ManagerId,
      id: Number(request.id || 0),
      employeeId: Number(request.employeeId || 0),
      employeeName: request.employeeName || 'Unknown User',
      creatorRole: (request.creatorRole ||
        'Employee') as TravelRequest['creatorRole'],
      source: request.source || '',
      destination: request.destination || '',
      startDate: this.normalizeDate(request.startDate),
      endDate: this.normalizeDate(request.endDate),
      purpose: request.purpose || '',
      estimatedBudget: Number(request.estimatedBudget || 0),
      priority: request.priority || 'Normal',
      status: request.status || 'DRAFT',
      itinerary: request.itinerary || (request as any).itineraries || [],
      expenses: normalizeExpenseArray(
        (request as any).expenses || (request as any).Expenses || [],
      ),
      timeline: request.timeline || [],
      totalExpense:
        request.totalExpense ||
        sumExpenses(
          normalizeExpenseArray(
            (request as any).expenses || (request as any).Expenses || [],
          ),
        ),
      createdAt: request.createdAt || new Date().toISOString(),
    };
  }

  private toRequestArray(response: TravelRequestListResponse): TravelRequest[] {
    if (Array.isArray(response)) {
      return response.map((request) => this.normalizeRequest(request));
    }

    if (Array.isArray(response.data)) {
      return response.data.map((request) => this.normalizeRequest(request));
    }

    if (Array.isArray(response.$values)) {
      return response.$values.map((request) => this.normalizeRequest(request));
    }

    return [];
  }

  private toMutationRequest(
    response: TravelRequestMutationResponse,
    fallback: Partial<TravelRequestPayload> | Partial<TravelRequest>,
    id?: number,
  ): TravelRequest {
    if ('id' in response) {
      return this.normalizeRequest(response);
    }

    const fallbackRequest = fallback as NormalizableTravelRequest;

    return this.normalizeRequest({
      ...fallback,
      id: fallbackRequest.id || id,
    } as NormalizableTravelRequest);
  }

  private normalizeDate(date?: string): string {
    if (!date || date.startsWith('0001-01-01')) {
      return '';
    }

    return date;
  }

  private updateCachedStatus(requestId: number, status: RequestStatus): void {
    this.getCachedRequest(requestId).status = status;
  }

  private getCurrentUserId(): number | null {
    return this.authService.getCurrentUserId();
  }
}
