import { inject } from '@angular/core';
import { Router, CanActivateFn } from '@angular/router';
import { AuthService } from '../services/auth.service';
import { Role } from '../../core/models/user.model';

export const authGuard: CanActivateFn = (route, state) => {
  const authService = inject(AuthService);
  const router = inject(Router);
  
  if (!authService.currentUser) {
    router.navigate(['/login']);
    return false;
  }

  const expectedRoles = route.data['roles'] as Role[];
  if (expectedRoles && !authService.hasRole(expectedRoles)) {
    const userRole = authService.currentUser?.role;
    if (userRole === 'Admin') {
      router.navigate(['/admin/dashboard']);
    } else if (userRole === 'Manager') {
      router.navigate(['/dashboard/manager']);
    } else if (userRole === 'Finance') {
      router.navigate(['/dashboard/finance']);
    } else {
      router.navigate(['/dashboard/employee']);
    }
    return false;
  }

  return true;
};
