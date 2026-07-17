import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TravelService } from '../../core/services/travel.service';
import { TravelRequest } from '../../core/models/travel-request.model';
import { Router, RouterModule } from '@angular/router';
import { CardWidgetComponent } from '../../shared/components/card-widget/card-widget.component';
import { StatusBadgeComponent } from '../../shared/components/status-badge/status-badge.component';

@Component({
  selector: 'app-employee-dashboard',
  standalone: true,
  imports: [CommonModule, RouterModule, CardWidgetComponent, StatusBadgeComponent],
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.scss'
})
export class EmployeeDashboardComponent implements OnInit {
  private travelService = inject(TravelService);
  private router = inject(Router);

  requests: TravelRequest[] = [];
  recentRequests: TravelRequest[] = [];
  upcomingTrips: TravelRequest[] = [];
  ongoingTrips: TravelRequest[] = [];

  totalRequests = 0;
  ongoingRequestsCount = 0;
  completedRequestsCount = 0;

  totalEstimatedExpenses = 0;
  totalActualExpenses = 0;

  approvedPercent = 0;
  pendingPercent = 0;
  completedPercent = 0;

  ngOnInit() {
    this.travelService.getEmployeeRequestsFromBackend().subscribe({
      next: (data) => {
        this.requests = data;
        this.calculateDashboardData();
      },
      error: (error) => {
        console.error('Unable to load employee trips', error);
      }
    });
  }

  private calculateDashboardData() {
    this.resetDashboardData();

    this.totalRequests = this.requests.length;
    
    this.ongoingRequestsCount = this.requests.filter(r => r.status === 'ONGOING').length;
    this.completedRequestsCount = this.requests.filter(r => r.status === 'COMPLETED' || r.status === 'REIMBURSEMENT_PENDING' || r.status === 'REIMBURSED').length;

    const pending = this.requests.filter(r => r.status === 'PENDING_MANAGER' || r.status === 'PENDING_FINANCE').length;
    const approved = this.requests.filter(r => r.status === 'APPROVED').length;

    if (this.totalRequests > 0) {
      this.approvedPercent = Math.round((approved / this.totalRequests) * 100);
      this.pendingPercent = Math.round((pending / this.totalRequests) * 100);
      this.completedPercent = Math.round((this.completedRequestsCount / this.totalRequests) * 100);
    }

    this.requests.forEach(req => {
      this.totalEstimatedExpenses += req.estimatedBudget || 0;
      this.totalActualExpenses += (req.expenses || []).reduce((sum, e) => sum + Number(e.amount || 0), 0);
    });

    this.recentRequests = [...this.requests].sort((a, b) => b.id - a.id).slice(0, 5);
    
    this.upcomingTrips = this.requests
      .filter(r => !['ONGOING', 'COMPLETED', 'REIMBURSEMENT_PENDING', 'REIMBURSEMENT_REJECTED', 'REIMBURSED', 'CANCELLED'].includes(r.status))
      .sort((a, b) => new Date(a.startDate).getTime() - new Date(b.startDate).getTime())
      .slice(0, 3);
      
    this.ongoingTrips = this.requests.filter(r => r.status === 'ONGOING');
  }

  private resetDashboardData() {
    this.totalRequests = 0;
    this.ongoingRequestsCount = 0;
    this.completedRequestsCount = 0;
    this.totalEstimatedExpenses = 0;
    this.totalActualExpenses = 0;
    this.approvedPercent = 0;
    this.pendingPercent = 0;
    this.completedPercent = 0;
    this.recentRequests = [];
    this.upcomingTrips = [];
    this.ongoingTrips = [];
  }

  viewRequest(requestId: number) {
    this.router.navigate(['/request-details', requestId]);
  }

  openItinerary(requestId: number) {
    this.router.navigate(['/itinerary', requestId]);
  }

  getActionLabel(status: string): string {
    switch(status) {
      case 'APPROVED':
        return 'Add Itinerary';
      case 'ONGOING':
        return 'Add Expenses';
      case 'COMPLETED':
      case 'REIMBURSEMENT_PENDING':
        return 'Submit Reimbursement';
      case 'DRAFT':
        return 'Edit';
      default:
        return 'View Details';
    }
  }

  handleAction(requestId: number, status: string) {
    switch(status) {
      case 'APPROVED':
      case 'ONGOING':
      case 'COMPLETED':
      case 'REIMBURSEMENT_PENDING':
        this.openItinerary(requestId);
        break;
      case 'DRAFT':
        this.router.navigate(['/employee/create-request', requestId]);
        break;
      default:
        this.viewRequest(requestId);
    }
  }

  canShowActionButton(status: string): boolean {
    return ['APPROVED', 'ONGOING', 'COMPLETED', 'REIMBURSEMENT_PENDING', 'DRAFT', 'PENDING_MANAGER', 'PENDING_FINANCE'].includes(status);
  }
}
