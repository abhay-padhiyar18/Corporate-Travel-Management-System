import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TravelRequest } from '../../../core/models/travel-request.model';

@Component({
  selector: 'app-timeline',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './timeline.component.html',
  styleUrl: './timeline.component.scss'
})
export class TimelineComponent {
  @Input() request!: TravelRequest;

  get computedTimeline() {
    if (this.request?.timeline && this.request.timeline.length > 0) {
      return this.request.timeline;
    }

    if (!this.request) return [];

    const timeline: any[] = [];
    const status = this.request.status;
    const createdAt = this.request.createdAt || new Date().toISOString();

    // 1. Creation
    timeline.push({
      label: 'Request Created',
      date: createdAt,
      status: 'done',
      comment: this.request.purpose
    });

    // 2. Manager Approval
    if (status === 'DRAFT') {
      timeline.push({ label: 'Manager Approval', status: 'pending', date: undefined });
    } else if (status === 'PENDING_MANAGER') {
      timeline.push({ label: 'Manager Approval', status: 'current', date: new Date().toISOString() });
    } else if (status === 'CANCELLED') {
      timeline.push({ label: 'Cancelled', status: 'rejected', comment: this.request.cancellationReason, date: new Date().toISOString() });
      return timeline;
    } else {
      timeline.push({ 
        label: 'Manager Approval', 
        status: this.request.managerComment && status === 'REJECTED' ? 'rejected' : 'done',
        comment: this.request.managerComment,
        date: (this.request.managerComment || status === 'REJECTED') ? new Date().toISOString() : undefined
      });
    }

    if (status === 'REJECTED' && this.request.managerComment) return timeline;

    // 3. Finance Approval
    if (['DRAFT', 'PENDING_MANAGER'].includes(status)) {
      timeline.push({ label: 'Finance Approval', status: 'pending', date: undefined });
    } else if (status === 'PENDING_FINANCE') {
      timeline.push({ label: 'Finance Approval', status: 'current', date: new Date().toISOString() });
    } else {
      timeline.push({ 
        label: 'Finance Approval', 
        status: status === 'REJECTED' ? 'rejected' : 'done',
        comment: this.request.financeComment,
        date: (this.request.financeComment || status === 'REJECTED') ? new Date().toISOString() : undefined
      });
    }

    if (status === 'REJECTED') return timeline;

    // 4. Trip Status
    if (['DRAFT', 'PENDING_MANAGER', 'PENDING_FINANCE'].includes(status)) {
      timeline.push({ label: 'Trip Execution', status: 'pending', date: undefined });
    } else if (['APPROVED', 'ONGOING'].includes(status)) {
      timeline.push({ label: 'Trip Execution', status: 'current', date: new Date().toISOString() });
    } else {
      timeline.push({ label: 'Trip Execution', status: 'done', date: status === 'COMPLETED' ? new Date().toISOString() : undefined });
    }

    // 5. Reimbursement
    if (!['COMPLETED', 'REIMBURSEMENT_PENDING', 'REIMBURSEMENT_REJECTED', 'REIMBURSED'].includes(status)) {
      timeline.push({ label: 'Reimbursement', status: 'pending', date: undefined });
    } else if (status === 'COMPLETED') {
      timeline.push({ label: 'Submit Expenses', status: 'current', date: new Date().toISOString() });
    } else if (status === 'REIMBURSEMENT_PENDING') {
      timeline.push({ label: 'Reimbursement Review', status: 'current', date: new Date().toISOString() });
    } else if (status === 'REIMBURSEMENT_REJECTED') {
      timeline.push({ label: 'Reimbursement Rejected', status: 'rejected', date: new Date().toISOString() });
    } else if (status === 'REIMBURSED') {
      timeline.push({ label: 'Reimbursed Successfully', status: 'done', date: new Date().toISOString() });
    }

    return timeline;
  }
}
