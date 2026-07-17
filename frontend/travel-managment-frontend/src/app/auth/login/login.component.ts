import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { Role } from '../../core/models/user.model';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './login.component.html'
})
export class LoginComponent {
  private fb = inject(FormBuilder);

  constructor(
    private authService: AuthService,
    private router: Router
  ) {}

  errorMsg = '';
  isLoading = false;

  loginForm = this.fb.group({
    email: [
      '',
      [
        Validators.required,
        Validators.email
      ]
    ],
    password: [
      '',
      [
        Validators.required,
        Validators.minLength(6)
      ]
    ]
  });

  isFieldInvalid(field: string): boolean {
    const control = this.loginForm.get(field);

    return !!control &&
           control.invalid &&
           (control.dirty || control.touched);
  }

  onSubmit(): void {
    if (this.loginForm.invalid) {
      this.loginForm.markAllAsTouched();
      return;
    }

    this.errorMsg = '';

    this.isLoading = true;

    const loginData = {
      email: this.loginForm.value.email?.toLowerCase() || '',
      password: this.loginForm.value.password || ''
    };

    this.authService.login(loginData)
      .subscribe({
        next: (response) => {
          console.log('Login Response:', response);
          this.isLoading = false;
          this.navigateByRole(this.authService.currentUser?.role || response.role);
        },

        error: (error) => {
          console.error('Login Error:', error);
          this.isLoading = false;

          if (error.status === 401) {
            this.errorMsg = 'Invalid email or password';
          } else if (error.status === 0) {
            this.errorMsg = 'Backend server not running';
          } else {
            this.errorMsg = error.error?.message || 'Something went wrong';
          }
        }
      });
  }

  fillDemoAccount(role: Role | 'employee' | 'manager' | 'finance' | 'admin'): void {
    const accounts: Record<string, { email: string; password: string }> = {
      employee: { email: 'happy@test.com', password: 'password123' },
      manager: { email: 'kushal@test.com', password: 'password123' },
      finance: { email: 'shakti@test.com', password: 'password123' },
      admin: { email: 'abhay@test.com', password: 'password123' }
    };

    const account = accounts[role.toLowerCase()];
    if (account) {
      this.loginForm.patchValue(account);
      this.errorMsg = '';
    }
  }

  private navigateByRole(role: Role): void {
    switch (role) {
      case 'Admin':
        this.router.navigate(['/admin/dashboard']);
        break;
      case 'Manager':
        this.router.navigate(['/dashboard/manager']);
        break;
      case 'Finance':
        this.router.navigate(['/dashboard/finance']);
        break;
      default:
        this.router.navigate(['/dashboard/employee']);
        break;
    }
  }
}


