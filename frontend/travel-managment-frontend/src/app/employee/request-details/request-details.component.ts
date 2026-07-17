import { Component, ViewChild, inject, OnInit, HostListener } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TravelService } from '../../core/services/travel.service';
import { TravelRequest, Expense, ItineraryItem } from '../../core/models/travel-request.model';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { BackButtonComponent } from '../../shared/components/back-button/back-button.component';
import { TimelineComponent } from '../../shared/components/timeline/timeline.component';
import { StatusBadgeComponent } from '../../shared/components/status-badge/status-badge.component';
import { ExpenseManagerComponent } from '../../shared/components/expense-manager/expense-manager.component';
import { ItineraryViewerComponent } from '../../shared/components/itinerary-viewer/itinerary-viewer.component';
import { ToastService } from '../../core/services/toast.service';

@Component({
  selector: 'app-request-details',
  standalone: true,
  imports: [CommonModule, RouterModule, BackButtonComponent, TimelineComponent, StatusBadgeComponent, ExpenseManagerComponent, ItineraryViewerComponent],
  templateUrl: './request-details.component.html',
  styleUrl: './request-details.component.scss'
})
export class RequestDetailsComponent implements OnInit {
  private travelService = inject(TravelService);
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private toastService = inject(ToastService);

  @ViewChild(ExpenseManagerComponent) expenseManager?: ExpenseManagerComponent;

  request: TravelRequest | null = null;
  requestId: number | null = null;
  expenses: Expense[] = [];
  isLoading = false;
  isDownloadingPdf = false;
  isDropdownOpen = false;

  ngOnInit() {
    this.route.paramMap.subscribe(params => {
      const id = params.get('id');
      if (id) {
        this.requestId = +id;
        this.loadRequest();
      }
    });
  }

  loadRequest(silent = false) {
    if(!this.requestId) return;
    if (!silent) {
      this.isLoading = true;
    }

    this.travelService.getRequestById(this.requestId).subscribe({
      next: (request) => {
        this.request = request;
        this.expenses = request.expenses || [];
        if (!silent) {
          this.isLoading = false;
        }
      },
      error: () => {
        if (!silent) {
          this.isLoading = false;
        }
        this.router.navigate(['/employee/request-list']);
      }
    });
  }

  get totalExpenses(): number {
    return (this.expenses || []).reduce((sum, e) => sum + Number(e.amount || 0), 0);
  }

  get budgetVariance(): number {
    return this.request ? this.totalExpenses - this.request.estimatedBudget : 0;
  }

  get tripDuration(): number {
    if (!this.request?.startDate || !this.request?.endDate) return 0;

    const start = new Date(this.request.startDate).getTime();
    const end = new Date(this.request.endDate).getTime();
    return Math.max(1, Math.round((end - start) / 86400000) + 1);
  }

  get canAddItinerary(): boolean {
    return !!this.request && ['APPROVED', 'ONGOING'].includes(this.request.status);
  }

  get canAddExpenses(): boolean {
    return !!this.request && ['COMPLETED', 'REIMBURSEMENT_REJECTED'].includes(this.request.status);
  }

  get canSubmitReimbursement(): boolean {
    return !!this.request && ['COMPLETED', 'REIMBURSEMENT_REJECTED'].includes(this.request.status) && this.expenses.length > 0;
  }

  get itineraryItems(): ItineraryItem[] {
    return this.request?.itinerary || [];
  }

  statusLabel(status: string): string {
    return this.travelService.getStatusLabel(status);
  }

  addItinerary() {
    if (!this.requestId) return;
    this.router.navigate(['/itinerary', this.requestId]);
  }

  addExpenses() {
    if (!this.canAddExpenses) {
      this.toastService.show('Expenses can be added after the trip is completed.', 'warning');
      return;
    }

    document.getElementById('expenses')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    setTimeout(() => this.expenseManager?.openExpenseForm(), 250);
  }

  submitReimbursement() {
    if (!this.expenseManager) {
      this.toastService.show('Expense details are still loading. Please try again.', 'warning');
      return;
    }

    this.expenseManager.submitExpenses();
  }

  duplicateRequest() {
    if (!this.request) return;
    
    const duplicatePayload = {
      source: this.request.source,
      destination: this.request.destination,
      startDate: this.request.startDate,
      endDate: this.request.endDate,
      purpose: this.request.purpose + ' (Copy)',
      estimatedBudget: this.request.estimatedBudget,
      status: 'DRAFT' as const,
      employeeId: this.request.employeeId,
      employeeName: this.request.employeeName,
      creatorRole: this.request.creatorRole
    };

    this.travelService.createRequest(duplicatePayload).subscribe({
      next: () => {
        this.toastService.show('Request duplicated successfully', 'success');
        this.router.navigate(['/employee/request-list']);
      },
      error: () => {
        this.toastService.show('Unable to duplicate request', 'error');
      }
    });
  }

  cancelRequest() {
    if (!this.request) return;
    const reason = prompt('Please enter a reason for cancellation:');
    if (reason) {
      this.travelService.updateRequest(this.request.id, {
        ...this.request,
        status: 'CANCELLED',
        cancellationReason: reason
      }).subscribe({
        next: () => {
          this.travelService.cancelRequest(this.request!.id, reason);
          this.toastService.show('Request cancelled', 'success');
          this.loadRequest();
        },
        error: () => {
          this.toastService.show('Unable to cancel request', 'error');
        }
      });
    }
  }

  async downloadInvoice() {
    if (!this.request) return;
    
    this.isDownloadingPdf = true;
    const element = document.getElementById('invoiceTemplate');
    if (!element) {
      this.toastService.show('Invoice template not found', 'error');
      this.isDownloadingPdf = false;
      return;
    }

    try {
      await new Promise(resolve => setTimeout(resolve, 100));

      const { jsPDF } = await import('jspdf');
      const html2canvas = (await import('html2canvas')).default;

      const canvas = await html2canvas(element, {
        scale: 2,
        useCORS: true,
        logging: false,
        backgroundColor: '#ffffff'
      });

      const imgData = canvas.toDataURL('image/png');
      
      const pdf = new jsPDF('p', 'mm', 'a4');
      const imgWidth = 210;
      const pageHeight = 297;
      const imgHeight = (canvas.height * imgWidth) / canvas.width;
      
      let heightLeft = imgHeight;
      let position = 0;

      // Add first page
      pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight);
      heightLeft -= pageHeight;

      // Handle multi-page invoices dynamically
      while (heightLeft >= 0) {
        position = heightLeft - imgHeight;
        pdf.addPage();
        pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight);
        heightLeft -= pageHeight;
      }

      const fileName = `TRIP-${this.request.id}-invoice.pdf`;
      pdf.save(fileName);
      this.toastService.show('Invoice downloaded successfully', 'success');
    } catch (error) {
      console.error('Error generating PDF:', error);
      this.toastService.show('Failed to generate invoice PDF', 'error');
    } finally {
      this.isDownloadingPdf = false;
    }
  }

  toggleDropdown(event: Event) {
    event.stopPropagation();
    this.isDropdownOpen = !this.isDropdownOpen;
  }

  @HostListener('document:click', ['$event'])
  onDocumentClick(event: Event) {
    this.isDropdownOpen = false;
  }
}
