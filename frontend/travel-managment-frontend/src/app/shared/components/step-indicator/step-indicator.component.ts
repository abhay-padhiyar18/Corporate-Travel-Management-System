import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-step-indicator',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="d-flex align-items-center justify-content-center mb-5 mt-3">
      <!-- Step 1 -->
      <div class="d-flex flex-column align-items-center position-relative">
        <div class="rounded-circle d-flex align-items-center justify-content-center fw-bold" 
             [ngClass]="currentStep >= 1 ? 'bg-primary text-white' : 'bg-light text-muted border'"
             style="width: 40px; height: 40px; z-index: 2;">
          1
        </div>
        <div class="small fw-medium mt-2" [ngClass]="currentStep >= 1 ? 'text-dark' : 'text-muted'">Create</div>
      </div>
      
      <!-- Line 1 -->
      <div class="flex-grow-1 mx-1 position-relative" style="max-width: 60px; height: 2px; top: -12px;"
           [ngClass]="currentStep >= 2 ? 'bg-primary' : 'bg-light'">
      </div>
      
      <!-- Step 2 -->
      <div class="d-flex flex-column align-items-center position-relative">
        <div class="rounded-circle d-flex align-items-center justify-content-center fw-bold" 
             [ngClass]="currentStep >= 2 ? 'bg-primary text-white' : 'bg-light text-muted border'"
             style="width: 40px; height: 40px; z-index: 2;">
          2
        </div>
        <div class="small fw-medium mt-2" [ngClass]="currentStep >= 2 ? 'text-dark' : 'text-muted'">Approval</div>
      </div>
      
      <!-- Line 2 -->
      <div class="flex-grow-1 mx-1 position-relative" style="max-width: 60px; height: 2px; top: -12px;"
           [ngClass]="currentStep >= 3 ? 'bg-primary' : 'bg-light'">
      </div>
      
      <!-- Step 3 -->
      <div class="d-flex flex-column align-items-center position-relative">
        <div class="rounded-circle d-flex align-items-center justify-content-center fw-bold" 
             [ngClass]="currentStep >= 3 ? 'bg-primary text-white' : 'bg-light text-muted border'"
             style="width: 40px; height: 40px; z-index: 2;">
          3
        </div>
        <div class="small fw-medium mt-2" [ngClass]="currentStep >= 3 ? 'text-dark' : 'text-muted'">Itinerary</div>
      </div>

      <!-- Line 3 -->
      <div class="flex-grow-1 mx-1 position-relative" style="max-width: 60px; height: 2px; top: -12px;"
           [ngClass]="currentStep >= 4 ? 'bg-primary' : 'bg-light'">
      </div>
      
      <!-- Step 4 -->
      <div class="d-flex flex-column align-items-center position-relative">
        <div class="rounded-circle d-flex align-items-center justify-content-center fw-bold" 
             [ngClass]="currentStep >= 4 ? 'bg-primary text-white' : 'bg-light text-muted border'"
             style="width: 40px; height: 40px; z-index: 2;">
          4
        </div>
        <div class="small fw-medium mt-2" [ngClass]="currentStep >= 4 ? 'text-dark' : 'text-muted'">Tracking</div>
      </div>
    </div>
  `
})
export class StepIndicatorComponent {
  @Input() currentStep: number = 1;
}
