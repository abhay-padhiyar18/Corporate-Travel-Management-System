import { Component, ElementRef, EventEmitter, Input, OnInit, Output, ViewChild, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AbstractControl, FormBuilder, FormGroup, ReactiveFormsModule, ValidationErrors, Validators } from '@angular/forms';
import { Expense, TravelRequest } from '../../../core/models/travel-request.model';
import { TravelService } from '../../../core/services/travel.service';
import { ExpenseService } from '../../../core/services/expense.service';
import { ToastService } from '../../../core/services/toast.service';
import { openFileFromUrl, downloadFileFromUrl } from '../../../core/utils/file.utils';
import { ChangeDetectorRef } from '@angular/core';
import { normalizeExpense, sumExpenses } from '../../../core/utils/expense.utils';

const MANAGEABLE_EXPENSE_STATUSES: TravelRequest['status'][] = ['ONGOING', 'COMPLETED', 'REIMBURSEMENT_REJECTED'];
const SUBMITTABLE_EXPENSE_STATUSES: TravelRequest['status'][] = ['COMPLETED', 'REIMBURSEMENT_REJECTED'];
const VISIBLE_EXPENSE_STATUSES: TravelRequest['status'][] = [
  'ONGOING',
  'COMPLETED',
  'REIMBURSEMENT_PENDING',
  'REIMBURSEMENT_REJECTED',
  'REIMBURSED'
];

@Component({
  selector: 'app-expense-manager',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './expense-manager.component.html'
})
export class ExpenseManagerComponent implements OnInit {
  @Input({ required: true }) request!: TravelRequest;
  @Input({ required: true }) requestId!: number;
  @Output() dataChanged = new EventEmitter<void>();

  @ViewChild('billUploadInput') billUploadInput?: ElementRef<HTMLInputElement>;

  private fb = inject(FormBuilder);
  private travelService = inject(TravelService);
  private expenseService = inject(ExpenseService);
  private toastService = inject(ToastService);
  private cdr = inject(ChangeDetectorRef);

  expenses: Expense[] = [];

  showExpenseForm = false;
  editingExpenseId: number | null = null;
  selectedBillFile: File | null = null;
  selectedFileBase64: string | null = null;
  selectedFileName: string | null = null;
  isBillLoading = false;

  expenseForm: FormGroup = this.fb.group({
    type: ['', Validators.required],
    amount: ['', [Validators.required, Validators.min(1)]],
    date: ['', [Validators.required, this.pastOrPresentDateValidator]],
    notes: ['']
  });

  pastOrPresentDateValidator(control: AbstractControl): ValidationErrors | null {
    if (!control.value) return null;
    const today = new Date().toISOString().split('T')[0];
    return control.value > today ? { futureDate: true } : null;
  }

  ngOnInit() {
    this.loadExpenses();
  }

  // Allow parent to tell us to reload
  loadExpenses() {
    this.expenseService.getExpensesByRequestId(this.requestId).subscribe({
      next: (expenses) => {
        this.expenses = expenses;
        this.request.expenses = expenses;
        this.cdr.detectChanges();
      },
      error: () => {
        this.expenses = this.request.expenses || [];
      }
    });
  }

  get totalExpenses(): number {
    return sumExpenses(this.expenses);
  }

  get canManageExpenses(): boolean {
    return MANAGEABLE_EXPENSE_STATUSES.includes(this.request.status);
  }

  get canShowExpenses(): boolean {
    return VISIBLE_EXPENSE_STATUSES.includes(this.request.status);
  }

  get canSubmitExpenses(): boolean {
    return SUBMITTABLE_EXPENSE_STATUSES.includes(this.request.status) && this.expenses.length > 0;
  }



  openExpenseForm() {
    if (!this.canManageExpenses) {
      this.toastService.show('Expenses can be added during or after the trip.', 'warning');
      return;
    }

    this.editingExpenseId = null;
    this.expenseForm.reset({
      type: 'Food',
      amount: '',
      date: '',
      notes: ''
    });
    this.selectedFileBase64 = null;
    this.selectedFileName = null;
    this.isBillLoading = false;
    this.showExpenseForm = true;
  }

  editExpense(expense: Expense) {
    if (!this.canManageExpenses) return;

    this.editingExpenseId = expense.id;
    this.expenseForm.reset({
      type: expense.type,
      amount: expense.amount,
      date: this.toDateInputValue(expense.date),
      notes: expense.notes ?? ''
    });
    this.selectedFileBase64 = expense.billUrl ?? null;
    this.selectedFileName = expense.billName ?? (expense.billUrl ? 'Existing bill' : null);
    this.isBillLoading = false;
    this.showExpenseForm = true;
  }

  closeExpenseForm() {
    this.showExpenseForm = false;
    this.editingExpenseId = null;
    this.expenseForm.reset();
    this.selectedBillFile = null;
    this.selectedFileBase64 = null;
    this.selectedFileName = null;
    this.isBillLoading = false;
    if (this.billUploadInput) {
      this.billUploadInput.nativeElement.value = '';
    }
  }

  onFileSelected(event: Event) {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    if (!file) return;

    this.selectedBillFile = file;
    this.selectedFileName = file.name;
    this.isBillLoading = true;
    const reader = new FileReader();
    reader.onload = () => {
      this.selectedFileBase64 = reader.result as string;
      this.isBillLoading = false;
    };
    reader.onerror = () => {
      this.selectedFileBase64 = null;
      this.selectedFileName = null;
      this.isBillLoading = false;
      this.toastService.show('Unable to read selected bill file', 'error');
    };
    reader.readAsDataURL(file);
  }

  saveExpense() {
    if (this.expenseForm.invalid) {
      this.expenseForm.markAllAsTouched();
      return;
    }

    if (this.isBillLoading) {
      this.toastService.show('Please wait for the bill file to finish uploading.', 'warning');
      return;
    }

    if (!this.canManageExpenses) {
      this.toastService.show('Expenses can be added during or after the trip.', 'warning');
      return;
    }

    const payload = {
      ...this.expenseForm.value,
      amount: Number(this.expenseForm.value.amount),
      travelRequestId: this.request.id,
      billUrl: this.selectedFileBase64 || undefined,
      billName: this.selectedFileName || undefined
    } as Partial<Expense>;

    const expensePayload = this.buildExpensePayload(payload, this.editingExpenseId || undefined);

    if (this.editingExpenseId) {
      this.expenseService.updateExpense(this.editingExpenseId, expensePayload).subscribe({
        next: (expense) => {
          this.toastService.show('Expense updated successfully', 'success');
          this.applySavedExpense(expense || { ...payload, id: this.editingExpenseId });
          this.closeExpenseForm();
          this.loadExpenses();
          this.dataChanged.emit();
        },
        error: (error) => {
          console.error('Unable to update expense', error);
          this.toastService.show('Unable to update expense', 'error');
        }
      });
    } else {
      this.expenseService.createExpense(expensePayload).subscribe({
        next: (expense) => {
          this.toastService.show('Expense added successfully', 'success');
          this.applySavedExpense(expense || payload);
          this.closeExpenseForm();
          this.loadExpenses();
          this.dataChanged.emit();
        },
        error: (error) => {
          console.error('Unable to add expense', error);
          this.toastService.show('Unable to add expense', 'error');
        }
      });
    }
  }

  deleteExpense(expenseId: number) {
    if (!this.canManageExpenses) return;
    if (!confirm('Remove this expense entry?')) return;

    this.expenseService.deleteExpense(expenseId).subscribe({
      next: () => {
        this.toastService.show('Expense deleted', 'info');
        this.expenses = this.expenses.filter(expense => expense.id !== expenseId);
        this.request.expenses = this.request.expenses?.filter(expense => expense.id !== expenseId) || [];
        this.loadExpenses();
        this.dataChanged.emit();
      },
      error: () => this.toastService.show('Unable to delete expense', 'error')
    });
  }

  submitExpenses() {
    if (!SUBMITTABLE_EXPENSE_STATUSES.includes(this.request.status)) {
      this.toastService.show('Trip must be completed before submitting reimbursement.', 'warning');
      return;
    }

    if (this.expenses.length === 0) {
      this.toastService.show('Add at least one expense before submitting.', 'warning');
      return;
    }

    this.travelService.submitReimbursement(this.requestId).subscribe({
      next: () => {
        this.toastService.show('Expenses submitted for reimbursement', 'success');
        this.loadExpenses();
        this.dataChanged.emit();
      },
      error: (error) => {
        console.log('Submit reimbursement error:', error);
        const errorMessage = typeof error?.error === 'string'
          ? error.error
          : (error?.error?.message || error?.message || 'Failed to submit expenses');
        this.toastService.show(errorMessage, 'error');
      }
    });
  }

  viewBill(url: string | undefined) {
    openFileFromUrl(url);
  }

  downloadBill(expenseId: number) {
    downloadFileFromUrl(expenseId);
  }

  private applySavedExpense(expense: Partial<Expense>) {
    const normalizedExpense = normalizeExpense(expense);
    const savedExpense = {
      ...normalizedExpense,
      travelRequestId: normalizedExpense.travelRequestId || this.request.id,
      amount: Number(normalizedExpense.amount || 0)
    };

    if (!savedExpense.id) return;

    const index = this.expenses.findIndex(item => item.id === savedExpense.id);
    this.expenses = index > -1
      ? this.expenses.map(item => item.id === savedExpense.id ? savedExpense : item)
      : [...this.expenses, savedExpense];
  }

  private buildExpensePayload(payload: Partial<Expense>, expenseId?: number): Partial<Expense> | FormData {
    if (!this.selectedBillFile) {
      return payload;
    }

    const formData = new FormData();
    if (expenseId) {
      formData.append('id', String(expenseId));
    }
    formData.append('type', this.expenseForm.value.type);
    formData.append('amount', String(Number(this.expenseForm.value.amount)));
    formData.append('date', this.expenseForm.value.date);
    formData.append('notes', this.expenseForm.value.notes || '');
    formData.append('travelRequestId', String(this.request.id));
    formData.append('billFile', this.selectedBillFile);
    return formData;
  }

  private toDateInputValue(date: string | undefined): string {
    return date ? date.split('T')[0] : '';
  }
}
