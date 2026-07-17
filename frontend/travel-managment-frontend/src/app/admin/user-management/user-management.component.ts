import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  FormsModule,
  ReactiveFormsModule,
  FormBuilder,
  Validators
} from '@angular/forms';
import { forkJoin } from 'rxjs';

import { BackButtonComponent } from '../../shared/components/back-button/back-button.component';

import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-user-management',
  standalone: true,

  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    BackButtonComponent
  ],

  templateUrl: './user-management.component.html',

  styleUrl: './user-management.component.scss'
})

export class UserManagementComponent
  implements OnInit {

  users: any[] = [];
  selectedUserIds = new Set<number>();

  roles = [
    'Employee',
    'Manager',
    'Finance',
    'Admin'
  ];

  searchTerm: string = '';

  showModal: boolean = false;

  isEditing: boolean = false;

  userForm: any;

  toastMessage: string | null = null;
  toastType: 'success' | 'danger' | 'info' = 'success';
  toastVisible: boolean = false;
  toastFading: boolean = false;
  private toastTimeout: any;

  constructor(

    private fb: FormBuilder,

    private authService: AuthService

  ) {
    this.userForm = this.fb.group({
      fullName: ['', Validators.required],
      email: ['', [Validators.required, Validators.email]],
      password: [''],
      role: ['Employee', Validators.required],
      isActive: [true],
      phoneNumber: [''],
      address: [''],
      department: ['']
    });
  }
  selectedUserId: number | null = null;

  ngOnInit(): void {

    this.loadUsers();
  }

  loadUsers() {
    this.selectedUserIds.clear();

    this.authService
      .getUsers()
      .subscribe({

        next: (data: any) => {

          console.log(data);

          this.users = data;
        },

        error: (err) => {

          console.log(err);
        }
      });
  }

  showToast(message: string, type: 'success' | 'danger' | 'info' = 'success') {
    if (this.toastTimeout) {
      clearTimeout(this.toastTimeout);
    }
    this.toastMessage = message;
    this.toastType = type;
    this.toastVisible = true;
    this.toastFading = false;

    this.toastTimeout = setTimeout(() => {
      this.toastFading = true;
      this.toastTimeout = setTimeout(() => {
        this.toastVisible = false;
        this.toastFading = false;
      }, 300);
    }, 4000);
  }

  get filteredUsers() {
    const term = this.searchTerm.toLowerCase();
    return this.users.filter(u =>
      (u.fullName || u.name)?.toLowerCase().includes(term) ||
      u.email?.toLowerCase().includes(term) ||
      u.department?.toLowerCase().includes(term) ||
      u.phoneNumber?.toLowerCase().includes(term)
    );
  }

  openModal(user?: any) {

    if (user) {

      this.isEditing = true;

      this.selectedUserId = user.id;

      this.userForm.get('password')?.clearValidators();
      this.userForm.get('password')?.updateValueAndValidity();

      this.userForm.patchValue({

        fullName: user.fullName || user.name,

        email: user.email,

        password: '',

        role: user.role,

        isActive:
          user.status === 'Active',

        phoneNumber: user.phoneNumber || '',

        address: user.address || '',

        department: user.department || ''
      });

    } else {

      this.isEditing = false;

      this.selectedUserId = null;

      this.userForm.get('password')?.setValidators([Validators.required, Validators.minLength(6)]);
      this.userForm.get('password')?.updateValueAndValidity();

      this.userForm.reset({

        fullName: '',

        email: '',

        password: '',

        role: 'Employee',

        isActive: true,

        phoneNumber: '',

        address: '',

        department: ''
      });
    }

    this.showModal = true;
  }

  closeModal() {

    this.showModal = false;
  }

  saveUser() {
    if (this.userForm.invalid) {
      this.userForm.markAllAsTouched();
      return;
    }

    const payload = {

      fullName:
        this.userForm.value.fullName,

      email:
        this.userForm.value.email,

      password:
        this.userForm.value.password,

      role:
        this.userForm.value.role,

      isActive:
        this.userForm.value.isActive,

      phoneNumber:
        this.userForm.value.phoneNumber,

      address:
        this.userForm.value.address,

      department:
        this.userForm.value.department
    };

    console.log(payload);

    //Update Userr
    if (this.isEditing &&
      this.selectedUserId) {
      this.authService.updateUser(
        this.selectedUserId,
        payload
      ).subscribe({

        next: () => {

          this.showToast('User Updated successfully!', 'success');

          this.loadUsers();

          this.closeModal();

          this.userForm.reset({
            role: 'Employee',
            isActive: true,
            phoneNumber: '',
            address: '',
            department: ''
          });
        },

        error: (err) => {

          console.log(err);

          this.showToast('Failed to update user', 'danger');
        }
      });

    } else {

      //Create user
      this.authService
        .register(payload)
        .subscribe({

          next: () => {

            this.showToast('User Created successfully!', 'success');

            this.loadUsers();

            this.closeModal();

            this.userForm.reset({
              role: 'Employee',
              isActive: true,
              phoneNumber: '',
              address: '',
              department: ''
            });
          },

          error: (err) => {

            console.log(err);

            this.showToast('Failed to create user', 'danger');
          }
        });
    }
  }

  toggleSelectUser(id: number) {
    if (this.selectedUserIds.has(id)) {
      this.selectedUserIds.delete(id);
    } else {
      this.selectedUserIds.add(id);
    }
  }

  isSelected(id: number): boolean {
    return this.selectedUserIds.has(id);
  }

  get isAllSelected(): boolean {
    const filtered = this.filteredUsers;
    if (filtered.length === 0) return false;
    return filtered.every(u => this.selectedUserIds.has(u.id));
  }

  toggleSelectAll() {
    if (this.isAllSelected) {
      this.filteredUsers.forEach(u => this.selectedUserIds.delete(u.id));
    } else {
      this.filteredUsers.forEach(u => this.selectedUserIds.add(u.id));
    }
  }

  deleteSelectedUsers() {
    if (this.selectedUserIds.size === 0) return;

    const count = this.selectedUserIds.size;
    if (confirm(`Are you sure you want to delete the ${count} selected user(s)?`)) {
      const deleteObservables = Array.from(this.selectedUserIds).map(id =>
        this.authService.deleteUser(id)
      );

      forkJoin(deleteObservables).subscribe({
        next: () => {
          this.showToast(`${count} users deleted successfully!`, 'success');
          this.selectedUserIds.clear();
          this.loadUsers();
        },
        error: (err) => {
          console.error(err);
          this.showToast('Failed to delete some or all of the selected users', 'danger');
          this.selectedUserIds.clear();
          this.loadUsers();
        }
      });
    }
  }

  deleteUser(id: number) {

    if (confirm(
      'Are you sure you want to delete this user?'
    )) {

      this.authService.deleteUser(id).subscribe({
        next: () => {
          this.showToast('User Deleted successfully!', 'success');
          this.loadUsers();
        },
        error: (err) => {
          console.log(err);
          this.showToast('Failed to delete user', 'danger');
        }
      });
    }
  }
}