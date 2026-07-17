import { CommonModule } from '@angular/common';
import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { TravelService } from '../../core/services/travel.service';
import { RequestStatus, TravelRequest } from '../../core/models/travel-request.model';
import { StatusBadgeComponent } from '../../shared/components/status-badge/status-badge.component';
import { TimelineComponent } from '../../shared/components/timeline/timeline.component';
import { BackButtonComponent } from '../../shared/components/back-button/back-button.component';
import { ItineraryViewerComponent } from '../../shared/components/itinerary-viewer/itinerary-viewer.component';
import { downloadFileFromUrl, openFileFromUrl } from '../../core/utils/file.utils';

@Component({
  selector: 'app-manager-team-trips',
  standalone: true,
  imports: [CommonModule, FormsModule, StatusBadgeComponent, TimelineComponent, BackButtonComponent, ItineraryViewerComponent],
  templateUrl: './team-trips.component.html'
})
export class ManagerTeamTripsComponent implements OnInit {

  private authService = inject(AuthService);
  private travelService = inject(TravelService);
  private router = inject(Router);

  trips = signal<TravelRequest[]>([]);
  statusFilter = signal<'All' | 'Upcoming' | 'Ongoing' | 'Done'>('All');
  searchQuery = signal('');
  selectedTrip: TravelRequest | null = null;
  selectedExpenseTrip: TravelRequest | null = null;

  filteredTrips = computed(() => {
    const query = this.searchQuery().toLowerCase();
    const status = this.statusFilter();

    return this.trips().filter(trip => {

      let matchesStatus = false;
      if (status === 'All') matchesStatus = true;
      else if (status === 'Upcoming' && trip.status === 'APPROVED') matchesStatus = true;
      else if (status === 'Ongoing' && trip.status === 'ONGOING') matchesStatus = true;
      else if (status === 'Done' && ['COMPLETED', 'REIMBURSEMENT_PENDING', 'REIMBURSEMENT_REJECTED', 'REIMBURSED'].includes(trip.status)) matchesStatus = true;

      const matchesQuery =
        !query ||
        trip.employeeName.toLowerCase().includes(query) ||
        trip.source.toLowerCase().includes(query) ||
        trip.destination.toLowerCase().includes(query) ||
        trip.purpose.toLowerCase().includes(query);

      return matchesStatus && matchesQuery;
    });
  });

  ngOnInit(): void {
    this.loadTrips();
  }

  loadTrips(): void {
    const user = this.authService.currentUser;

    if (!user) return;

    const statuses: RequestStatus[] = [
      'APPROVED',
      'ONGOING',
      'COMPLETED',
      'REIMBURSEMENT_PENDING',
      'REIMBURSEMENT_REJECTED',
      'REIMBURSED'
    ];

    this.travelService.getTeamRequestsFromBackend(user.id).subscribe({
      next: (teamTrips) => {
        this.trips.set(
          teamTrips
            .filter(trip => statuses.includes(trip.status))
            .sort((a, b) => b.id - a.id)
        );
      },
      error: (error) => {
        console.error('Unable to load team trips', error);
        this.trips.set([]);
      }
    });
  }

  viewItinerary(tripId: number): void {
    this.selectedTrip =
      this.travelService.getRequestById(tripId) ?? null;
  }

  viewExpenseSummary(tripId: number): void {
    this.selectedExpenseTrip =
      this.travelService.getRequestById(tripId) ?? null;
  }

  viewRequest(tripId: number): void {
    this.router.navigate(['/request-details', tripId]);
  }

  closeModals(): void {
    this.selectedTrip = null;
    this.selectedExpenseTrip = null;
  }

  viewBill(url: string | undefined) {
    openFileFromUrl(url);
  }

  downloadBill(expenseId: number) {
    downloadFileFromUrl(expenseId);
  }
}
