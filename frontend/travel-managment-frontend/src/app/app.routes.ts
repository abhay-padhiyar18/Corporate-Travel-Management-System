import { Routes } from '@angular/router';
import { authGuard } from './core/guards/auth.guard';
import { LayoutComponent } from './shared/components/layout/layout.component';

export const routes: Routes = [
  { path: '', redirectTo: 'login', pathMatch: 'full' },
  {
    path: 'login',
    loadComponent: () => import('./auth/login/login.component').then(m => m.LoginComponent)
  },
  {
    path: '',
    component: LayoutComponent,
    canActivate: [authGuard],
    children: [
      // General Authenticated Routes
      {
        path: 'profile',
        loadComponent: () => import('./shared/components/profile/profile.component').then(m => m.ProfileComponent)
      },
      // Employee Routes
      {
        path: 'dashboard/employee',
        loadComponent: () => import('./employee/dashboard/dashboard.component').then(m => m.EmployeeDashboardComponent),
        data: { roles: ['Employee'] }
      },
      {
        path: 'employee/create-request',
        loadComponent: () => import('./employee/create-request/create-request.component').then(m => m.RequestFormComponent),
        data: { roles: ['Employee', 'Manager'] }
      },
      {
        path: 'employee/edit-request/:id',
        loadComponent: () => import('./employee/create-request/create-request.component').then(m => m.RequestFormComponent),
        data: { roles: ['Employee', 'Manager'] }
      },

      {
        path: 'itinerary/:id',
        loadComponent: () => import('./employee/itinerary/itinerary.component').then(m => m.ItineraryComponent),
        data: { roles: ['Employee', 'Manager'] }
      },
      {
        path: 'employee/request-details/:id',
        loadComponent: () => import('./employee/request-details/request-details.component').then(m => m.RequestDetailsComponent),
        data: { roles: ['Employee', 'Manager'] }
      },
      {
        path: 'request-details/:id',
        loadComponent: () => import('./employee/request-details/request-details.component').then(m => m.RequestDetailsComponent),
        data: { roles: ['Employee', 'Manager', 'Finance'] }
      },
      {
        path: 'employee/request-list',
        loadComponent: () => import('./employee/request-list/request-list.component').then(m => m.RequestListComponent),
        data: { roles: ['Employee', 'Manager'] }
      },

      {
        path: 'travel-history',
        loadComponent: () => import('./employee/travel-history/travel-history.component').then(m => m.TravelHistoryComponent),
        data: { roles: ['Employee'] }
      },

      // Manager Routes
      {
        path: 'dashboard/manager',
        loadComponent: () => import('./manager/dashboard/dashboard.component').then(m => m.ManagerDashboardComponent),
        data: { roles: ['Manager'] }
      },
      {
        path: 'manager/approval-page',
        loadComponent: () => import('./shared/components/approvals/approvals.component').then(m => m.ApprovalsComponent),
        data: { roles: ['Manager'] }
      },

      {
        path: 'manager/team-trips',
        loadComponent: () => import('./manager/team-trips/team-trips.component').then(m => m.ManagerTeamTripsComponent),
        data: { roles: ['Manager'] }
      },



      // Finance Routes
      {
        path: 'dashboard/finance',
        loadComponent: () => import('./finance/dashboard/dashboard.component').then(m => m.FinanceDashboardComponent),
        data: { roles: ['Finance'] }
      },
      {
        path: 'finance/approval-page',
        loadComponent: () => import('./shared/components/approvals/approvals.component').then(m => m.ApprovalsComponent),
        data: { roles: ['Finance'] }
      },
      {
        path: 'finance/reimbursement-approvals',
        loadComponent: () => import('./finance/reimbursement-approvals/reimbursement-approvals.component').then(m => m.ReimbursementApprovalsComponent),
        data: { roles: ['Finance'] }
      },
      {
        path: 'finance/reimbursement',
        loadComponent: () => import('./finance/reimbursement/reimbursement.component').then(m => m.ReimbursementComponent),
        data: { roles: ['Finance'] }
      },
      // Admin Routes
      {
        path: 'admin/dashboard',
        loadComponent: () => import('./admin/dashboard/dashboard.component').then(m => m.AdminDashboardComponent),
        data: { roles: ['Admin'] }
      },
      {
        path: 'admin/users',
        loadComponent: () => import('./admin/user-management/user-management.component').then(m => m.UserManagementComponent),
        data: { roles: ['Admin'] }
      },
      {
        path: 'admin/travel-policies',
        loadComponent: () => import('./admin/travel-policies/travel-policies.component').then(m => m.TravelPoliciesComponent),
        data: { roles: ['Admin'] }
      },
      {
        path: 'admin/trips-overview',
        loadComponent: () => import('./admin/trips-overview/trips-overview.component').then(m => m.TripsOverviewComponent),
        data: { roles: ['Admin'] }
      },
      {
        path: 'admin/reports',
        loadComponent: () => import('./admin/reports/reports.component').then(m => m.ReportsComponent),
        data: { roles: ['Admin'] }
      },
      {
        path: 'admin/settings',
        loadComponent: () => import('./admin/settings/settings.component').then(m => m.SettingsComponent),
        data: { roles: ['Admin'] }
      }
    ]
  },
  { path: '**', redirectTo: 'login' }
];
