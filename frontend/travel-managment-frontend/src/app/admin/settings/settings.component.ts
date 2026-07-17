import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { BackButtonComponent } from "../../shared/components/back-button/back-button.component";

@Component({
  selector: 'app-settings',
  standalone: true,
  imports: [CommonModule, FormsModule, BackButtonComponent],
  templateUrl: './settings.component.html',
  styleUrl: './settings.component.scss'
})
export class SettingsComponent {
  settings = {
    allowEmployeeSelfRegistration: false,
    requireFinanceApprovalForAll: true,
    enableEmailNotifications: true,
    maintenanceMode: false
  };

  saveSettings() {
    alert('Settings saved successfully!');
  }
}
