import { Injectable, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { Observable, tap } from 'rxjs';
import { Role, User } from '../models/user.model';
import { environment } from '../../../environments/environment';

export interface LoginRequest {
  email: string;
  password: string;
}

export interface LoginResponse extends User {
  token?: string;
}

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private http = inject(HttpClient);
  private router = inject(Router);
  private currentUserSignal = signal<User | null>(this.getSavedUser());

  private apiUrl = `${environment.apiBaseUrl}/auth`;

  get currentUser(): User | null {
    return this.currentUserSignal();
  }

  login(data: LoginRequest): Observable<LoginResponse> {
    return this.http.post<LoginResponse>(`${this.apiUrl}/login`, data).pipe(
      tap(response => this.saveSession(response))
    );
  }

  register(data: any) {
    return this.http.post(`${this.apiUrl}/register`, data);
  }

  getUsers() {
    return this.http.get(`${this.apiUrl}/users`);

  }

  updateUser(
    id: number,
    data: any
  ) {

    return this.http.put(
      `${this.apiUrl}/users/${id}`,
      data
    );
  }

  deleteUser(id: number) {
    return this.http.delete(`${this.apiUrl}/users/${id}`);

  }

  logout(): void {
    this.currentUserSignal.set(null);
    localStorage.removeItem('currentUser');
    localStorage.removeItem('user');
    localStorage.removeItem('role');
    localStorage.removeItem('userId');
    localStorage.removeItem('token');
    this.router.navigate(['/login']);
  }

  hasRole(roles: Role[]): boolean {
    const user = this.currentUser;
    return !!user && roles.includes(user.role);
  }

  updateProfile(data: Partial<User>): void {
    const currentUser = this.currentUser;

    if (currentUser) {
      const updatedUser = { ...currentUser, ...data };
      this.currentUserSignal.set(updatedUser);
      localStorage.setItem('currentUser', JSON.stringify(updatedUser));
      localStorage.setItem('user', JSON.stringify(updatedUser));
    }
  }

  private saveSession(response: LoginResponse): void {
    const user = this.toUser(response);

    this.currentUserSignal.set(user);
    localStorage.setItem('currentUser', JSON.stringify(user));
    localStorage.setItem('user', JSON.stringify(user));
    localStorage.setItem('role', user.role);
    localStorage.setItem('userId', user.id.toString());

    if (response.token) {
      localStorage.setItem('token', response.token);
    }
  }

  private getSavedUser(): User | null {
    const savedUser = localStorage.getItem('currentUser');

    if (!savedUser) {
      return null;
    }

    try {
      return JSON.parse(savedUser) as User;
    } catch {
      localStorage.removeItem('currentUser');
      return null;
    }
  }  private toUser(response: LoginResponse): User {
    return {
      id: response.id,
      username: response.username || response.email,
      email: response.email,
      role: this.normalizeRole(response.role),
      name: response.name || response.username || response.email,
      avatar: response.avatar
    };
  }
  private normalizeRole(role: string): Role {
    switch (role.toLowerCase()) {
      case 'admin':
        return 'Admin';
      case 'manager':
        return 'Manager';
      case 'finance':
        return 'Finance';
      default:
        return 'Employee';
    }
  }
  
  getCurrentUserId(): number | null {
    const user = this.currentUser;
    return user && user.id ? Number(user.id) : null;
  }
}
