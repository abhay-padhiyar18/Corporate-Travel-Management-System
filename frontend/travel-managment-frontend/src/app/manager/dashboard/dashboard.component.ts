import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { TravelService } from '../../core/services/travel.service';
import { AuthService } from '../../core/services/auth.service';
import { RequestStatus, TravelRequest } from '../../core/models/travel-request.model';
import { CardWidgetComponent } from '../../shared/components/card-widget/card-widget.component';

@Component({
  selector: 'app-manager-dashboard',
  standalone: true,
  imports: [CommonModule, RouterModule, CardWidgetComponent],
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.scss'
})
export class ManagerDashboardComponent implements OnInit {
  private authService = inject(AuthService);
  private travelService = inject(TravelService);

  pendingApprovals: TravelRequest[] = [];
  teamTrips: TravelRequest[] = [];
  actionItems: TravelRequest[] = [];
  recentActivity: TravelRequest[] = [];
  
  pendingApprovalCount = 0;
  activeTeamTripCount = 0;
  completedTripCount = 0;

  ngOnInit() {
    this.loadDashboard();
  }

  loadDashboard() {
    const user = this.authService.currentUser;
    if (!user) return;

    this.travelService.getAllRequests().subscribe({
      next: (requests) => {
        this.pendingApprovals = requests.filter(request => request.status === 'PENDING_MANAGER').sort((a, b) => b.id - a.id);
        this.teamTrips = requests.filter(request => request.delegateManagerId === user.id).sort((a, b) => b.id - a.id);
        this.recentActivity = [...this.pendingApprovals, ...this.teamTrips]
          .sort((a, b) => b.id - a.id)
          .slice(0, 5);

        this.actionItems = [...this.pendingApprovals]
          .sort((a, b) => b.id - a.id);

        this.pendingApprovalCount = this.pendingApprovals.length;
        this.activeTeamTripCount = this.teamTrips.filter(req => ['APPROVED', 'ONGOING'].includes(req.status)).length;
        this.completedTripCount = this.teamTrips.filter(req => ['COMPLETED', 'REIMBURSEMENT_PENDING', 'REIMBURSEMENT_REJECTED', 'REIMBURSED'].includes(req.status)).length;
      },
      error: (error) => {
        console.error('Unable to load manager dashboard data', error);
        this.pendingApprovals = [];
        this.teamTrips = [];
        this.recentActivity = [];
        this.actionItems = [];
        this.pendingApprovalCount = 0;
        this.activeTeamTripCount = 0;
        this.completedTripCount = 0;
      }
    });
  }




  statusLabel(status: RequestStatus) {
    return this.travelService.getStatusLabel(status);
  }
}
