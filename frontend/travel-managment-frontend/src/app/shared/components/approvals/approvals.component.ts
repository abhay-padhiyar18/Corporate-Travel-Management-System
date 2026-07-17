import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { TravelService } from '../../../core/services/travel.service';
import { ToastService } from '../../../core/services/toast.service';
import { AuthService } from '../../../core/services/auth.service';
import { TravelRequest } from '../../../core/models/travel-request.model';
import { BackButtonComponent } from '../back-button/back-button.component';
import { StatusBadgeComponent } from '../status-badge/status-badge.component';

@Component({
  selector: 'app-approvals',
  standalone: true,
  imports: [CommonModule, FormsModule, BackButtonComponent, StatusBadgeComponent],
  templateUrl: './approvals.component.html'
})
export class ApprovalsComponent implements OnInit {
  private travelService = inject(TravelService);
  private toastService = inject(ToastService);
  private authService = inject(AuthService);
  private router = inject(Router);
  
  requests: TravelRequest[] = [];
  selectedRequest: TravelRequest | null = null;
  selectedRequestIds = new Set<number>();
  comment: string = '';

  isApproving = false;
  isRejecting = false;
  get isLoading() { return this.isApproving || this.isRejecting; }
  get hasSelection() { return this.selectedRequestIds.size > 0; }
  
  isManager = false;
  isFinance = false;

  ngOnInit() {
    this.isManager = this.authService.hasRole(['Manager']);
    this.isFinance = this.authService.hasRole(['Finance']);
    this.loadRequests();
  }

  loadRequests() {
    if (this.isManager) {
      this.requests = this.travelService.getPendingManagerRequests().sort((a, b) => b.id - a.id);
    } else if (this.isFinance) {
      this.requests = this.travelService.getPendingFinanceRequests().sort((a, b) => b.id - a.id);
    }
    this.selectedRequestIds.clear();
  }

  openModal(req: TravelRequest) {
    this.selectedRequest = req;
    this.comment = '';
  }

  viewRequest(requestId: number) {
    this.router.navigate(['/request-details', requestId]);
  }

  closeModal() {
    this.selectedRequest = null;
    this.comment = '';
    this.isApproving = false;
    this.isRejecting = false;
  }

  approve() {
    if (this.selectedRequest) {
      this.isApproving = true;
      const requestAction = this.isManager 
        ? this.travelService.approveByManager(this.selectedRequest.id, this.comment)
        : this.travelService.approveByFinance(this.selectedRequest.id, this.comment);

      requestAction.subscribe({
        next: () => {
          this.toastService.show(`Request approved by ${this.isManager ? 'Manager' : 'Finance'}`, 'success');
          this.closeModal();
          this.loadRequests();
        },
        error: () => {
          this.toastService.show('Failed to approve request', 'error');
          this.isApproving = false;
        }
      });
    }
  }

  reject() {
    if (this.selectedRequest) {
      this.isRejecting = true;
      const requestAction = this.isManager 
        ? this.travelService.rejectByManager(this.selectedRequest.id, this.comment)
        : this.travelService.rejectByFinance(this.selectedRequest.id, this.comment);

      requestAction.subscribe({
        next: () => {
          this.toastService.show(`Request rejected by ${this.isManager ? 'Manager' : 'Finance'}`, 'warning');
          this.closeModal();
          this.loadRequests();
        },
        error: () => {
          this.toastService.show('Failed to reject request', 'error');
          this.isRejecting = false;
        }
      });
    }
  }

  areAllSelected(): boolean {
    return this.requests.length > 0 && this.selectedRequestIds.size === this.requests.length;
  }

  toggleSelection(reqId: number) {
    if (reqId === -1) {
      if (this.areAllSelected()) {
        this.selectedRequestIds.clear();
      } else {
        this.requests.forEach(req => this.selectedRequestIds.add(req.id));
      }
      return;
    }

    if (this.selectedRequestIds.has(reqId)) {
      this.selectedRequestIds.delete(reqId);
    } else {
      this.selectedRequestIds.add(reqId);
    }
  }

  approveSelected() {
    if (!this.hasSelection) return;
    this.isApproving = true;
    const ids = Array.from(this.selectedRequestIds);
    
    // In a real scenario, you'd probably use forkJoin or Promise.all here
    let completedCount = 0;
    
    ids.forEach(id => {
      const action = this.isManager ? this.travelService.approveByManager(id, this.comment) : this.travelService.approveByFinance(id, this.comment);
      action.subscribe({
        next: () => {
          completedCount++;
          if (completedCount === ids.length) {
            this.toastService.show('Selected requests approved', 'success');
            this.loadRequests();
            this.closeModal();
          }
        },
        error: () => {
          this.toastService.show(`Failed to approve request ${id}`, 'error');
        }
      });
    });
  }

  rejectSelected() {
    if (!this.hasSelection) return;
    this.isRejecting = true;
    const ids = Array.from(this.selectedRequestIds);
    
    let completedCount = 0;
    
    ids.forEach(id => {
      const action = this.isManager ? this.travelService.rejectByManager(id, this.comment) : this.travelService.rejectByFinance(id, this.comment);
      action.subscribe({
        next: () => {
          completedCount++;
          if (completedCount === ids.length) {
            this.toastService.show('Selected requests rejected', 'warning');
            this.loadRequests();
            this.closeModal();
          }
        },
        error: () => {
          this.toastService.show(`Failed to reject request ${id}`, 'error');
        }
      });
    });
  }
}
