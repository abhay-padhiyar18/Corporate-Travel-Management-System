import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators, AbstractControl, ValidationErrors } from '@angular/forms';
import { TravelRequestPayload, TravelService } from '../../core/services/travel.service';
import { ToastService } from '../../core/services/toast.service';
import { Router, ActivatedRoute } from '@angular/router';
import { BackButtonComponent } from '../../shared/components/back-button/back-button.component';
import { RequestStatus, TravelRequest } from '../../core/models/travel-request.model';
import { AuthService } from '../../core/services/auth.service';

type RequestFormValue = {
  source: string;
  destination: string;
  startDate: string;
  endDate: string;
  purpose: string;
  estimatedBudget: number;
};

@Component({
  selector: 'app-request-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, BackButtonComponent],
  templateUrl: './create-request.component.html',
  styleUrl: './create-request.component.scss'
})
export class RequestFormComponent implements OnInit {
  private fb = inject(FormBuilder);
  private travelService = inject(TravelService);
  private authService = inject(AuthService);
  private toastService = inject(ToastService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);

  form: FormGroup = this.fb.group({
    source: ['', Validators.required],
    destination: ['', Validators.required],
    startDate: ['', [Validators.required, this.futureDateValidator]],
    endDate: ['', [Validators.required, this.futureDateValidator]],
    purpose: ['', Validators.required],
    estimatedBudget: ['', [Validators.required, Validators.min(1)]]
  }, { validators: this.dateRangeValidator });

  isEditMode = false;
  requestId: number | null = null;
  isLoading = false;
  draftRequest: TravelRequest | null = null;

  ngOnInit() {
    this.route.paramMap.subscribe(params => {
      const id = params.get('id');
      if (id) {
        this.isEditMode = true;
        this.requestId = +id;
        this.loadDraftData(this.requestId);
      }
    });
  }
  

  futureDateValidator(control: AbstractControl): ValidationErrors | null {
    if (!control.value) return null;
    const today = new Date().toISOString().split('T')[0];
    return control.value < today ? { pastDate: true } : null;
  }

  dateRangeValidator(group: FormGroup): ValidationErrors | null {
    const start = group.get('startDate')?.value;
    const end = group.get('endDate')?.value;
    if (start && end && start > end) {
      return { dateRange: true };
    }
    return null;
  }

  loadDraftData(id: number) {
    this.isLoading = true;

    this.travelService.getRequestById(id).subscribe({
      next: (req) => {
        this.isLoading = false;

        if (req.status !== 'DRAFT') {
          this.showNotEditableError();
          return;
        }

        this.draftRequest = req;

        this.form.patchValue({
          source: req.source,
          destination: req.destination,
          startDate: this.toDateInputValue(req.startDate),
          endDate: this.toDateInputValue(req.endDate),
          purpose: req.purpose,
          estimatedBudget: req.estimatedBudget
        });
      },
      error: () => {
        this.isLoading = false;
        this.showNotEditableError();
      }
    });
  }

  isFieldInvalid(field: string): boolean {
    const control = this.form.get(field);
    return !!control && control.invalid && (control.dirty || control.touched);
  }

  private getRequestFormValue(): RequestFormValue {
    return {
      ...this.form.value,
      estimatedBudget: Number(this.form.value.estimatedBudget)
    } as RequestFormValue;
  }
private createRequestPayload(status: RequestStatus): TravelRequestPayload {


  const user = this.authService.currentUser;

  const payload: TravelRequestPayload = {
    ...this.getRequestFormValue(),
    status: status,
    employeeId: user?.id || 0,
    employeeName: user?.name || 'Unknown User',
    creatorRole: user?.role || 'Employee'
  };

  console.log('FINAL PAYLOAD:', payload);

  return payload;
}

  private updateRequestPayload(status: RequestStatus): Partial<TravelRequestPayload & TravelRequest> {
    const user = this.authService.currentUser;

    return {
      id: this.requestId || this.draftRequest?.id,
      ...this.getRequestFormValue(),
      status,
      employeeId: this.draftRequest?.employeeId || user?.id,
      employeeName: this.draftRequest?.employeeName || user?.name,
      creatorRole: this.draftRequest?.creatorRole || user?.role
    };
  }

  private toDateInputValue(date: string): string {
    if (!date || date.startsWith('0001-01-01')) {
      return '';
    }

    return date.split('T')[0];
  }

  saveDraft() {
    if (!this.form.valid && Object.keys(this.form.value).some(key => this.form.value[key])) {
      this.toastService.show('Please fill in all required fields', 'warning');
      return;
    }

    this.isLoading = true;
    const payload = this.requestId
      ? this.updateRequestPayload('DRAFT')
      : this.createRequestPayload('DRAFT');

    if (this.requestId) {
      this.travelService.updateRequest(this.requestId, payload).subscribe({
        next: () => {
          this.handleSaveSuccess('Draft Updated', 'info');
        },
        error: () => this.handleSaveError('Failed to update draft')
      });
    } else {
      this.travelService.createRequest(payload as TravelRequestPayload).subscribe({
        next: () => {
          this.handleSaveSuccess('Draft Saved', 'info');
        },
        error: () => this.handleSaveError('Failed to save draft')
      });
    }
  }

  submitRequest() {
    if (this.form.invalid) {
      this.toastService.show('Please fill in all required fields', 'warning');
      return;
    }

    this.isLoading = true;
    const status = this.getSubmissionStatus();
    const payload = this.requestId
      ? this.updateRequestPayload(status)
      : this.createRequestPayload(status);

    if (this.requestId) {
      this.travelService.updateRequest(this.requestId, payload).subscribe({
        next: () => {
          this.handleSaveSuccess('Request Submitted', 'success');
        },
        error: () => this.handleSaveError('Failed to submit request')
      });
    } else {
      this.travelService.createRequest(payload as TravelRequestPayload).subscribe({
        next: () => {
          this.handleSaveSuccess('Request Submitted', 'success');
        },
        error: () => this.handleSaveError('Failed to submit request')
      });
    }
  }

  private getSubmissionStatus(): RequestStatus {
    return this.authService.currentUser?.role === 'Manager'
      ? 'PENDING_FINANCE'
      : 'PENDING_MANAGER';
  }

  private handleSaveSuccess(message: string, type: 'success' | 'info') {
    this.isLoading = false;
    this.toastService.show(message, type);
    this.router.navigate(['/employee/request-list']);
  }

  private handleSaveError(message: string) {
    this.isLoading = false;
    this.toastService.show(message, 'error');
  }

  private showNotEditableError() {
    this.toastService.show('Request not found or cannot be edited', 'error');
    this.router.navigate(['/employee/request-list']);
  }
}
