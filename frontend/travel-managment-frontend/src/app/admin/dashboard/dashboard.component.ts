import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { Subscription } from 'rxjs';
import { AuthService } from '../../core/services/auth.service';
import { TravelService } from '../../core/services/travel.service';

@Component({
  selector: 'app-admin-dashboard',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.scss'
})
export class AdminDashboardComponent implements OnInit, OnDestroy {
  stats = [
    { label: 'Total Users', value: 0, icon: 'bi-people', color: 'primary' },
    { label: 'Total Trips', value: 0, icon: 'bi-airplane', color: 'info' },
    { label: 'Pending Approvals', value: 0, icon: 'bi-clock-history', color: 'warning' },
    { label: 'Total Expenses', value: 'INR 0', icon: 'bi-currency-rupee', color: 'success' }
  ];

  recentUsers: any[] = [];
  
  private usersSub?: Subscription;
  private tripsSub?: Subscription;

  constructor(
    private authService: AuthService,
    private travelService: TravelService
  ) {}

  ngOnInit(): void {
    this.loadDashboardData();
  }

  private loadDashboardData() {
    // Load Users and populate total users & recent users
    this.usersSub = this.authService.getUsers().subscribe({
      next: (users: any) => {
        const userList = Array.isArray(users) ? users : [];
        this.stats[0].value = userList.length;

        // Sort by ID descending to get recently created first, and take top 5
        this.recentUsers = [...userList]
          .sort((a, b) => b.id - a.id)
          .slice(0, 5);
      },
      error: (err) => console.error('Failed to load users for dashboard', err)
    });

    // Trips and expenses
    this.tripsSub = this.travelService.getAllRequests().subscribe({
      next: (requests) => {
        const totalTrips = Array.isArray(requests) ? requests.length : 0;
        const pending = Array.isArray(requests) ? requests.filter(r => r.status === 'PENDING_MANAGER' || r.status === 'PENDING_FINANCE').length : 0;
        const totalExpenses = Array.isArray(requests) ? requests.reduce((sum, r) => sum + (r.totalExpense || 0), 0) : 0;

        this.stats[1].value = totalTrips;
        this.stats[2].value = pending;
        this.stats[3].value = `INR ${totalExpenses}`;
      },
      error: (err) => console.error('Failed to load trips for stats', err)
    });
  }

  ngOnDestroy(): void {
    if (this.usersSub) {
      this.usersSub.unsubscribe();
    }
    if (this.tripsSub) {
      this.tripsSub.unsubscribe();
    }
  }
}
