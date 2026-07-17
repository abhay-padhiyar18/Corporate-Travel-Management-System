import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { forkJoin, of } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { ExpenseService } from '../../core/services/expense.service';
import { TravelService } from '../../core/services/travel.service';
import { ToastService } from '../../core/services/toast.service';
import { Expense, TravelRequest } from '../../core/models/travel-request.model';
import { StatusBadgeComponent } from '../../shared/components/status-badge/status-badge.component';

type ReimbursementView = {
  travelRequestId: number;
  category: string;
  amount: number;
  proofUrl: string;
  status: 'Pending' | 'Approved' | 'Rejected';
};

@Component({
  selector: 'app-reimbursement',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, StatusBadgeComponent],
  templateUrl: './reimbursement.component.html',styleUrl: './reimbursement.component.scss'})
export class ReimbursementComponent implements OnInit {
  private travelService = inject(TravelService);
  private expenseService = inject(ExpenseService);
  private fb = inject(FormBuilder);
  private toastService = inject(ToastService);

  reimbursements: ReimbursementView[] = [];
  totalAmount = 0;
  isLoading = false;

  form: FormGroup = this.fb.group({
    travelRequestId: ['', Validators.required],
    category: ['Flight', Validators.required],
    amount: ['', [Validators.required, Validators.min(1)]],
    proofUrl: ['', Validators.required]
  });

  ngOnInit() {
    this.loadReimbursements();
  }

  loadReimbursements() {
    forkJoin({
      expenses: this.expenseService.getAllExpenses().pipe(catchError(() => of([]))),
      requests: this.travelService.refreshAllRequests().pipe(catchError(() => of([])))
    }).subscribe({
      next: ({ expenses, requests }) => {
        this.reimbursements = expenses
          .map(expense => this.mapExpenseToView(expense, requests as TravelRequest[]))
          .sort((a, b) => b.travelRequestId - a.travelRequestId);
        this.totalAmount = this.reimbursements.reduce((sum, r) => sum + r.amount, 0);
      },
      error: (err) => {
        console.error('Unable to load reimbursements', err);
        this.reimbursements = [];
        this.totalAmount = 0;
      }
    });
  }

  isFieldInvalid(field: string): boolean {
    const control = this.form.get(field);
    return !!control && control.invalid && (control.dirty || control.touched);
  }

  getCategoryIcon(cat: string): string {
    switch (cat) {
      case 'Flight': return 'bi-airplane';
      case 'Hotel': return 'bi-building';
      case 'Meals': return 'bi-cup-hot';
      case 'Transport': return 'bi-car-front';
      default: return 'bi-tag';
    }
  }

  submitReimbursement() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.isLoading = true;
    const payload = {
      travelRequestId: Number(this.form.value.travelRequestId),
      type: this.mapCategoryToExpenseType(this.form.value.category),
      amount: Number(this.form.value.amount),
      billUrl: this.form.value.proofUrl,
      notes: `${this.form.value.category} expense submitted by finance`
    };

    this.expenseService.createExpense(payload).subscribe({
      next: () => {
        this.form.reset({ category: 'Flight' });
        this.loadReimbursements();
        this.toastService.show('Expense submitted successfully', 'success');
        this.isLoading = false;
      },
      error: (err) => {
        console.error('Unable to submit reimbursement', err);
        this.toastService.show('Failed to submit reimbursement', 'error');
        this.isLoading = false;
      }
    });
  }

  private mapExpenseToView(expense: Expense, requests: TravelRequest[]): ReimbursementView {
    const request = requests.find(req => req.id === expense.travelRequestId);
    return {
      travelRequestId: expense.travelRequestId,
      category: this.getCategoryLabel(expense.type),
      amount: Number(expense.amount || 0),
      proofUrl: expense.billUrl || '',
      status: this.getStatusLabel(request?.status)
    };
  }

  private getCategoryLabel(type: string): string {
    switch (type) {
      case 'Food': return 'Meals';
      case 'Hotel': return 'Hotel';
      case 'Transport': return 'Transport';
      default: return 'Other';
    }
  }

  private getStatusLabel(status?: string): 'Pending' | 'Approved' | 'Rejected' {
    if (status === 'REIMBURSEMENT_REJECTED') return 'Rejected';
    if (status === 'REIMBURSED') return 'Approved';
    return 'Pending';
  }

  private mapCategoryToExpenseType(category: string): string {
    switch (category) {
      case 'Meals': return 'Food';
      case 'Flight': return 'Other';
      case 'Hotel': return 'Hotel';
      case 'Transport': return 'Transport';
      default: return 'Other';
    }
  }
}
