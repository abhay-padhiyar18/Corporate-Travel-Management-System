import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TravelService } from '../../core/services/travel.service';
import { TravelRequest } from '../../core/models/travel-request.model';
import { RouterModule } from '@angular/router';
import { CardWidgetComponent } from '../../shared/components/card-widget/card-widget.component';

@Component({
  selector: 'app-finance-dashboard',
  standalone: true,
  imports: [CommonModule, RouterModule, CardWidgetComponent],
  templateUrl: './dashboard.component.html',styleUrl: './dashboard.component.scss'})
export class FinanceDashboardComponent implements OnInit {
  private travelService = inject(TravelService);
  
  pendingRequests: TravelRequest[] = [];
  pendingReimbursementRequests: TravelRequest[] = [];
  pendingCount = 0;
  pendingReimbursementCount = 0;
  totalBudget = 0;

  ngOnInit() {
    this.travelService.getPendingFinanceRequestsFromBackend().subscribe({
      next: (requests) => {
        this.pendingRequests = requests.sort((a, b) => b.id - a.id);
        this.pendingCount = this.pendingRequests.length;
        this.totalBudget = this.pendingRequests.reduce((sum, req) => sum + req.estimatedBudget, 0);
      },
      error: (err) => {
        console.error('Unable to load pending finance requests', err);
      }
    });

    this.travelService.getPendingReimbursementRequestsFromBackend().subscribe({
      next: (requests) => {
        this.pendingReimbursementRequests = requests.sort((a, b) => b.id - a.id);
        this.pendingReimbursementCount = this.pendingReimbursementRequests.length;
      },
      error: (err) => {
        console.error('Unable to load pending reimbursement requests', err);
      }
    });
  }
}
