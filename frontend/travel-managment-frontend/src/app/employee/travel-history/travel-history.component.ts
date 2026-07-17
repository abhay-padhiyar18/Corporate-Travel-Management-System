import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { TravelService } from '../../core/services/travel.service';
import { TravelRequest } from '../../core/models/travel-request.model';
import { StatusBadgeComponent } from '../../shared/components/status-badge/status-badge.component';

@Component({
  selector: 'app-travel-history',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule, StatusBadgeComponent],
  templateUrl: './travel-history.component.html'
})
export class TravelHistoryComponent implements OnInit {
  private travelService = inject(TravelService);
  private router = inject(Router);

  requests = signal<TravelRequest[]>([]);
  searchQuery = signal('');
  visibleLimit = signal(5);

  historyRequests = computed(() => this.requests());

  filteredRequests = computed(() => {
    const query = this.searchQuery().toLowerCase();
    return this.historyRequests().filter(request => {
      const matchesQuery = !query ||
        request.destination.toLowerCase().includes(query) ||
        request.source.toLowerCase().includes(query) ||
        request.purpose.toLowerCase().includes(query) ||
        request.id.toString().includes(query);
      return matchesQuery;
    });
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

  get completedCount() {
    return this.historyRequests().filter(r => r.status === 'COMPLETED').length;
  }

  get reimbursementPendingCount() {
    return this.historyRequests().filter(r => r.status === 'REIMBURSEMENT_PENDING').length;
  }

  get reimbursedCount() {
    return this.historyRequests().filter(r => r.status === 'REIMBURSED').length;
  }

  get rejectedCount() {
    return this.historyRequests().filter(r => r.status === 'REIMBURSEMENT_REJECTED').length;
  }

  ngOnInit() {
    this.travelService.getEmployeeRequestsFromBackend().subscribe({
      next: (requests) => {
        this.requests.set(
          requests
            .filter(request =>
              ['COMPLETED', 'REIMBURSEMENT_PENDING', 'REIMBURSEMENT_REJECTED', 'REIMBURSED']
                .includes(request.status)
            )
            .sort((a, b) => b.id - a.id)
        );
      },
      error: (error) => {
        console.error('Unable to load travel history', error);
      }
    });
  }

  viewRequest(requestId: number) {
    this.router.navigate(['/request-details', requestId]);
  }
}
