import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { TravelService } from '../../core/services/travel.service';
import { ToastService } from '../../core/services/toast.service';
import { TravelRequest } from '../../core/models/travel-request.model';
import { BackButtonComponent } from '../../shared/components/back-button/back-button.component';
import { StatusBadgeComponent } from '../../shared/components/status-badge/status-badge.component';
import { TimelineComponent } from '../../shared/components/timeline/timeline.component';
import { downloadFileFromUrl, openFileFromUrl } from '../../core/utils/file.utils';

@Component({
  selector: 'app-reimbursement-approvals',
  standalone: true,
  imports: [CommonModule, FormsModule, BackButtonComponent, StatusBadgeComponent, TimelineComponent],
  templateUrl: './reimbursement-approvals.component.html',
  styleUrl: './reimbursement-approvals.component.scss'
})
export class ReimbursementApprovalsComponent implements OnInit {
  private travelService = inject(TravelService);
  private toastService = inject(ToastService);

  requests: TravelRequest[] = [];
  selectedRequest: TravelRequest | null = null;
  comment = '';
  processingId: number | null = null;
  isApproving = false;
  searchQuery = '';

  get filteredRequests(): TravelRequest[] {
    if (!this.searchQuery) return this.requests;
    const query = this.searchQuery.toLowerCase();
    return this.requests.filter(r =>
      r.destination.toLowerCase().includes(query) ||
      r.source.toLowerCase().includes(query) ||
      r.employeeName.toLowerCase().includes(query) ||
      r.id.toString().includes(query)
    );
  }

  ngOnInit() {
    this.loadRequests();
  }

  loadRequests() {
    this.travelService.getPendingReimbursementRequestsFromBackend().subscribe({
      next: (requests) => {
        this.requests = requests.sort((a, b) => b.id - a.id);
      },
      error: (err) => {
        console.error('Unable to load reimbursement approval requests', err);
        this.requests = this.travelService.getPendingReimbursementRequests().sort((a, b) => b.id - a.id);
      }
    });
  }

  openReview(req: TravelRequest) {
    this.selectedRequest = req;
    this.comment = '';
  }

  closeReview() {
    this.selectedRequest = null;
    this.comment = '';
    this.processingId = null;
  }

  approve() {
    this.process(true);
  }

  reject() {
    this.process(false);
  }

  private process(approve: boolean) {
    if (!this.selectedRequest) return;

    this.processingId = this.selectedRequest.id;
    this.isApproving = approve;

    const action = approve 
      ? this.travelService.approveReimbursement(this.selectedRequest.id, this.comment)
      : this.travelService.rejectReimbursement(this.selectedRequest.id, this.comment);

    action.subscribe({
      next: () => {
        this.toastService.show(
          approve ? 'Reimbursement approved successfully' : 'Reimbursement rejected',
          approve ? 'success' : 'warning'
        );
        this.closeReview();
        // Since we fetch from cache, we should ensure the backend is polled if needed,
        // but updateRequest automatically updates the cache so loadRequests will pick it up.
        this.loadRequests();
      },
      error: () => {
        this.toastService.show('Failed to process reimbursement', 'error');
        this.processingId = null;
      }
    });
  }

  getTotalExpenses(request: TravelRequest): number {
    return (request.expenses || []).reduce((sum, exp) => sum + Number(exp.amount || 0), 0);
  }

  getExpenseCount(request: TravelRequest): number {
    return (request.expenses || []).length;
  }

  viewBill(url: string | undefined) {
    openFileFromUrl(url);
  }

  downloadBill(expenseId: number) {
    downloadFileFromUrl(expenseId);
  }
}
