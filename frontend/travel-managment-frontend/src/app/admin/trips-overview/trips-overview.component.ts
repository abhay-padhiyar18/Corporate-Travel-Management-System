import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { BackButtonComponent } from "../../shared/components/back-button/back-button.component";

@Component({
  selector: 'app-trips-overview',
  standalone: true,
  imports: [CommonModule, FormsModule, BackButtonComponent],
  templateUrl: './trips-overview.component.html',
  styleUrl: './trips-overview.component.scss'
})
export class TripsOverviewComponent {
  trips = [
    { id: 'TRP-1001', employee: 'John Doe', department: 'Engineering', destination: 'New York', dates: 'Oct 10 - Oct 15', status: 'Pending' },
    { id: 'TRP-1002', employee: 'Jane Smith', department: 'Sales', destination: 'London', dates: 'Oct 12 - Oct 20', status: 'Approved' },
    { id: 'TRP-1003', employee: 'Bob Wilson', department: 'Marketing', destination: 'Paris', dates: 'Oct 18 - Oct 22', status: 'Rejected' },
    { id: 'TRP-1004', employee: 'Alice Brown', department: 'Engineering', destination: 'Tokyo', dates: 'Nov 01 - Nov 10', status: 'Completed' },
    { id: 'TRP-1005', employee: 'Charlie Davis', department: 'Sales', destination: 'Chicago', dates: 'Nov 05 - Nov 08', status: 'Approved' }
  ];

  filterStatus: string = '';
  filterEmployee: string = '';
  filterDepartment: string = '';

  get filteredTrips() {
    return this.trips.filter(t => {
      const matchStatus = this.filterStatus ? t.status === this.filterStatus : true;
      const matchEmployee = this.filterEmployee ? t.employee.toLowerCase().includes(this.filterEmployee.toLowerCase()) : true;
      const matchDepartment = this.filterDepartment ? t.department === this.filterDepartment : true;
      return matchStatus && matchEmployee && matchDepartment;
    });
  }

  getStatusBadgeClass(status: string): string {
    switch(status) {
      case 'Pending': return 'bg-warning text-dark';
      case 'Approved': return 'bg-success';
      case 'Rejected': return 'bg-danger';
      case 'Completed': return 'bg-primary';
      default: return 'bg-secondary';
    }
  }
}
