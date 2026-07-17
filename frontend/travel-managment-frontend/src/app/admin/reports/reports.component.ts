import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { BackButtonComponent } from "../../shared/components/back-button/back-button.component";

@Component({
  selector: 'app-reports',
  standalone: true,
  imports: [CommonModule, BackButtonComponent],
  templateUrl: './reports.component.html',
  styleUrl: './reports.component.scss'
})
export class ReportsComponent {
  totalTravelCost = 145000;
  
  departmentExpenses = [
    { name: 'Engineering', amount: 65000, percentage: 45 },
    { name: 'Sales', amount: 45000, percentage: 31 },
    { name: 'Marketing', amount: 25000, percentage: 17 },
    { name: 'HR & Admin', amount: 10000, percentage: 7 }
  ];

  frequentTravelers = [
    { name: 'John Doe', department: 'Sales', trips: 15, totalCost: 18000 },
    { name: 'Jane Smith', department: 'Engineering', trips: 12, totalCost: 22000 },
    { name: 'Alice Brown', department: 'Marketing', trips: 8, totalCost: 10500 },
    { name: 'Charlie Davis', department: 'Sales', trips: 7, totalCost: 9000 }
  ];
}
