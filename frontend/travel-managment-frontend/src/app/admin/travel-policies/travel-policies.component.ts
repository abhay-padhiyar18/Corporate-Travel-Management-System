import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { BackButtonComponent } from "../../shared/components/back-button/back-button.component";

@Component({
  selector: 'app-travel-policies',
  standalone: true,
  imports: [CommonModule, FormsModule, BackButtonComponent],
  templateUrl: './travel-policies.component.html',
  styleUrl: './travel-policies.component.scss'
})
export class TravelPoliciesComponent {
  policies = [
    { id: 1, role: 'Employee', maxBudget: 5000, travelModes: ['Train', 'Bus', 'Economy Flight'], hotelLimit: 150 },
    { id: 2, role: 'Manager', maxBudget: 15000, travelModes: ['Train', 'Business Flight'], hotelLimit: 300 },
    { id: 3, role: 'Executive', maxBudget: 50000, travelModes: ['First Class Flight'], hotelLimit: 800 }
  ];

  showModal: boolean = false;
  selectedPolicy: any = null;

  editPolicy(policy: any) {
    this.selectedPolicy = { ...policy };
    this.showModal = true;
  }

  closeModal() {
    this.showModal = false;
    this.selectedPolicy = null;
  }

  savePolicy() {
    const index = this.policies.findIndex(p => p.id === this.selectedPolicy.id);
    if (index !== -1) {
      this.policies[index] = { ...this.selectedPolicy };
    }
    this.closeModal();
  }
}
