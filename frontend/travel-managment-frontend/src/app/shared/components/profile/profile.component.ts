import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { AuthService } from '../../../core/services/auth.service';
import { ToastService } from '../../../core/services/toast.service';
import { BackButtonComponent } from '../back-button/back-button.component';

@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, BackButtonComponent],
  templateUrl: './profile.component.html'
})
export class ProfileComponent implements OnInit {
  private fb = inject(FormBuilder);
  public authService = inject(AuthService);
  private toastService = inject(ToastService);

  isLoading = false;

  profileForm = this.fb.group({
    name: ['', Validators.required],
    email: ['', [Validators.required, Validators.email]],
    avatar: ['']
  });

  ngOnInit() {
    const user = this.authService.currentUser;
    if (user) {
      this.profileForm.patchValue({
        name: user.name,
        email: user.email,
        avatar: user.avatar
      });
    }
  }

  isFieldInvalid(field: string): boolean {
    const control = this.profileForm.get(field);
    return !!control && control.invalid && (control.dirty || control.touched);
  }

  onSubmit() {
    if (this.profileForm.invalid) {
      this.profileForm.markAllAsTouched();
      return;
    }

    this.isLoading = true;
    setTimeout(() => {
      this.authService.updateProfile({
        name: this.profileForm.value.name || '',
        email: this.profileForm.value.email || '',
        avatar: this.profileForm.value.avatar || ''
      });
      this.toastService.show('Profile updated successfully!', 'success');
      this.isLoading = false;
    }, 600);
  }
}
