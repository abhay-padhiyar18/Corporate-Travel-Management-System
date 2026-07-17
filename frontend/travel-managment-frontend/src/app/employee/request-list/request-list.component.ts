import { Component, inject, OnInit, computed, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TravelService } from '../../core/services/travel.service';
import { TravelRequest, RequestStatus } from '../../core/models/travel-request.model';
import { RouterModule, Router } from '@angular/router';
import { StatusBadgeComponent } from '../../shared/components/status-badge/status-badge.component';
import { FormsModule } from '@angular/forms';
import { BackButtonComponent } from "../../shared/components/back-button/back-button.component";

@Component({
  selector: 'app-request-list',
  standalone: true,
  imports: [CommonModule, RouterModule, StatusBadgeComponent, FormsModule, BackButtonComponent],
  templateUrl: './request-list.component.html',
  styleUrl: './request-list.component.scss'
})
export class RequestListComponent implements OnInit {
  private travelService = inject(TravelService);
  private router = inject(Router);

  requests = signal<TravelRequest[]>([]);
  isLoading = signal(false);
  errorMessage = signal('');
  
  searchQuery = signal('');
  statusFilter = signal<string>('All');
  statusOptions: RequestStatus[] = ['DRAFT', 'PENDING_MANAGER', 'PENDING_FINANCE', 'APPROVED', 'REJECTED', 'ONGOING', 'COMPLETED', 'REIMBURSEMENT_PENDING', 'REIMBURSEMENT_REJECTED', 'REIMBURSED', 'CANCELLED'];
  visibleLimit = signal(5);
  
  filteredRequests = computed(() => {
    let filtered = this.requests();
    const query = this.searchQuery().toLowerCase();
    const status = this.statusFilter();

    if (query) {
      filtered = filtered.filter(r => 
        (r.destination || '').toLowerCase().includes(query) || 
        (r.source || '').toLowerCase().includes(query) ||
        this.requestCode(r.id).toLowerCase().includes(query)
      );
    }

    if (status !== 'All') {
      filtered = filtered.filter(r => r.status === status);
    }

    return filtered;
  });

  visibleRequests = computed(() => {
    return this.filteredRequests().slice(0, this.visibleLimit());
  });

  hasMoreRequests = computed(() => {
    return this.filteredRequests().length > this.visibleLimit();
  });

  showMore() {
    this.visibleLimit.update(limit => limit + 5);
  }

  ngOnInit() {
    this.loadRequests();
  }

  loadRequests() {
    this.isLoading.set(true);
    this.errorMessage.set('');

    this.travelService.getEmployeeRequestsFromBackend().subscribe({
      next: (requests) => {
        this.requests.set(requests.sort((a, b) => b.id - a.id));
        this.isLoading.set(false);
      },
      error: (error) => {
        console.error('Unable to load travel requests', error);
        this.errorMessage.set('Unable to load travel requests.');
        this.isLoading.set(false);
      }
    });
  }

  statusLabel(status: RequestStatus) {
    return this.travelService.getStatusLabel(status);
  }

  editDraft(id: number) {
    this.router.navigate(['/employee/edit-request', id]);
  }

  submitDraft(id: number) {
    const request = this.requests().find(item => item.id === id);

    if (!request) {
      return;
    }

    this.travelService.updateRequest(id, {
      ...request,
      status: 'PENDING_MANAGER'
    }).subscribe({
      next: () => this.loadRequests(),
      error: (error) => {
        console.error('Unable to submit draft', error);
      }
    });
  }

  deleteRequest(id: number) {
    this.travelService.deleteRequest(id).subscribe({
      next: () => this.loadRequests(),
      error: (error) => {
        console.error('Unable to delete request', error);
      }
    });
  }

  requestCode(id: number | null | undefined): string {
    return `TR-${String(id || '').slice(-4)}`;
  }

  addItinerary(id: number) {
    this.router.navigate(['/itinerary', id]);
  }

  submitExpense(id: number) {
    this.router.navigate(['/itinerary', id]);
  }

  viewRequest(id: number) {
    this.router.navigate(['/request-details', id]);
  }
}
