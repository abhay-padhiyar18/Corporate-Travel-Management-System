import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-status-badge',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './status-badge.component.html',styleUrl: './status-badge.component.scss'})
export class StatusBadgeComponent {
  @Input() status: string = '';

  get label(): string {
    const labels: Record<string, string> = {
      DRAFT: 'Draft',
      PENDING_MANAGER: 'Pending Manager',
      PENDING_FINANCE: 'Pending Finance',
      APPROVED: 'Approved',
      REJECTED: 'Rejected',
      ONGOING: 'Ongoing',
      COMPLETED: 'Completed',
      EXPENSE_SUBMITTED: 'Expense Submitted',
      EXPENSE_REJECTED: 'Expense Rejected',
      REIMBURSED: 'Reimbursed',
      CANCELLED: 'Cancelled'
    };
    return labels[this.status] || this.status;
  }

  getBadgeClass(): string {
    switch(this.status?.toLowerCase()) {
      case 'draft': return 'badge-draft';
      case 'pending':
      case 'pending_manager':
      case 'pending_finance':
      case 'pending manager approval':
      case 'pending finance approval': return 'badge-pending';
      case 'approved': return 'badge-approved';
      case 'rejected': return 'badge-rejected';
      case 'ongoing': return 'badge-ongoing';
      case 'completed': return 'badge-completed';
      case 'expense_submitted':
      case 'expense submitted': return 'badge-expense';
      case 'expense_rejected': return 'badge-rejected';
      case 'reimbursed': return 'badge-reimbursed';
      case 'cancelled': return 'badge-cancelled';
      default: return 'badge-draft';
    }
  }

  getIconClass(): string {
    switch(this.status?.toLowerCase()) {
      case 'draft': return 'bi-pencil';
      case 'pending':
      case 'pending_manager':
      case 'pending_finance':
      case 'pending manager approval':
      case 'pending finance approval': return 'bi-hourglass-split';
      case 'approved': return 'bi-check-circle';
      case 'rejected': return 'bi-x-circle';
      case 'ongoing': return 'bi-play-circle';
      case 'completed': return 'bi-flag';
      case 'expense_submitted':
      case 'expense submitted': return 'bi-receipt';
      case 'expense_rejected': return 'bi-x-circle';
      case 'reimbursed': return 'bi-cash-coin';
      case 'cancelled': return 'bi-slash-circle';
      default: return 'bi-info-circle';
    }
  }
}
