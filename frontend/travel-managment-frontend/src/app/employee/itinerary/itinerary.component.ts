import { ItineraryService } from '../../core/services/itinerary.service';
import { CommonModule } from '@angular/common';
import { Component, inject, OnInit } from '@angular/core';
import { AbstractControl, FormBuilder, FormGroup, ReactiveFormsModule, ValidationErrors, ValidatorFn, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { ItineraryItem, TravelRequest } from '../../core/models/travel-request.model';
import { TravelService } from '../../core/services/travel.service';
import { ToastService } from '../../core/services/toast.service';
import { BackButtonComponent } from '../../shared/components/back-button/back-button.component';
import { StatusBadgeComponent } from '../../shared/components/status-badge/status-badge.component';
import { TimelineComponent } from '../../shared/components/timeline/timeline.component';
import { ExpenseManagerComponent } from '../../shared/components/expense-manager/expense-manager.component';

@Component({
  selector: 'app-itinerary-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterModule, BackButtonComponent, StatusBadgeComponent, TimelineComponent, ExpenseManagerComponent],
  templateUrl: './itinerary.component.html',
  styleUrls: ['./itinerary.component.scss']
})
export class ItineraryComponent implements OnInit {
  constructor(
    private itineraryService:
      ItineraryService
  ) { }

  private fb = inject(FormBuilder);
  private travelService = inject(TravelService);
  private toastService = inject(ToastService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);

  requestId: number | null = null;
  request: TravelRequest | null = null;
  itineraries: ItineraryItem[] = [];
  showItineraryForm = false;
  editingItineraryIndex: number | null = null;

  itineraryForm: FormGroup = this.fb.group({
    activity: ['', Validators.required],
    time: [''],
    requiresHotel: [false],
    mode: ['Flight', Validators.required],
    source: ['', Validators.required],
    destination: ['', Validators.required],
    date: ['', Validators.required],
    hotelName: [''],
    checkIn: [''],
    checkOut: ['']
  });

  ngOnInit() {
    this.itineraryForm.addValidators([this.tripDateBoundaryValidator(), this.hotelDateValidator]);

    this.itineraryForm.get('requiresHotel')?.valueChanges.subscribe(req => {
      if (!req) {
        this.itineraryForm.patchValue({ hotelName: '', checkIn: '', checkOut: '' });
      }
    });

    this.route.paramMap.subscribe(params => {
      const id = params.get('requestId') ?? params.get('id');
      if (id) {
        this.requestId = +id;
        this.loadRequestData(this.requestId);
      }
    });
  }

  get itineraryEntries(): ItineraryItem[] {
    return this.itineraries;
  }

  tripDateBoundaryValidator(): ValidatorFn {
    return (group: AbstractControl): ValidationErrors | null => {
      if (!this.request) return null;
      
      const dateCtrl = group.get('date');
      if (!dateCtrl?.value) return null;

      const reqStart = this.request.startDate.split('T')[0];
      const reqEnd = this.request.endDate.split('T')[0];
      const itemDate = dateCtrl.value;

      if (itemDate < reqStart || itemDate > reqEnd) {
        return { outOfBounds: true };
      }
      return null;
    };
  }

  hotelDateValidator(group: AbstractControl): ValidationErrors | null {
    const requiresHotel = group.get('requiresHotel')?.value;
    const checkIn = group.get('checkIn')?.value;
    const checkOut = group.get('checkOut')?.value;

    if (requiresHotel) {
      if (!checkIn || !checkOut) return { hotelDatesRequired: true };
      if (checkIn > checkOut) return { invalidCheckOut: true };
    }
    return null;
  }

  get canCompleteTrip(): boolean {
    return !!this.request && ['APPROVED', 'ONGOING'].includes(this.request.status) && this.itineraryEntries.length > 0;
  }



  loadRequestData(id: number) {
    this.travelService.getRequestById(id).subscribe({
      next: (request) => {
        this.request = request;

        const allowedStatuses = ['APPROVED', 'ONGOING', 'COMPLETED', 'REIMBURSEMENT_PENDING', 'REIMBURSEMENT_REJECTED', 'REIMBURSED'];
        if (!allowedStatuses.includes(this.request.status)) {
          this.toastService.show('Itinerary is available only after manager and finance approval.', 'warning');
          this.router.navigate(['/employee/request-list']);
          return;
        }

        this.loadItineraries(id);
      },
      error: () => {
        this.toastService.show('Request not found', 'error');
        this.router.navigate(['/employee/request-list']);
      }
    });
  }

  loadItineraries(requestId: number) {
    this.itineraryService.getItinerariesByRequestId(requestId).subscribe({
      next: (itineraries) => {
        this.itineraries = itineraries;
      },
      error: () => {
        this.toastService.show('Unable to load itineraries', 'error');
      }
    });
  }

  modeIcon(mode: ItineraryItem['mode']): string {
    const icons: Record<ItineraryItem['mode'], string> = {
      Flight: 'bi-airplane',
      Train: 'bi-train-front',
      Bus: 'bi-bus-front'
    };

    return icons[mode] ?? icons.Bus;
  }

  openItineraryForm() {
    this.editingItineraryIndex = null;
    this.itineraryForm.reset({
      activity: '',
      time: '',
      requiresHotel: false,
      mode: 'Flight',
      source: this.request?.source ?? '',
      destination: this.request?.destination ?? '',
      date: '',
      hotelName: '',
      checkIn: '',
      checkOut: ''
    });
    this.showItineraryForm = true;
  }

  editItinerary(entry: ItineraryItem, index: number) {
    this.editingItineraryIndex = index;
    const hasHotel = !!(entry.hotelName || entry.hotelDetails);

    // Attempt to extract date part if date field contains datetime
    let dateStr = entry.date;
    if (dateStr && dateStr.includes('T')) {
      dateStr = dateStr.split('T')[0];
    }

    this.itineraryForm.reset({
      activity: entry.activity ?? '',
      time: entry.time ?? '',
      requiresHotel: hasHotel,
      mode: entry.mode,
      source: entry.source,
      destination: entry.destination,
      date: dateStr,
      hotelName: entry.hotelName ?? entry.hotelDetails ?? '',
      checkIn: entry.checkIn ?? '',
      checkOut: entry.checkOut ?? ''
    });
    this.showItineraryForm = true;
  }

  closeItineraryForm() {
    this.showItineraryForm = false;
    this.editingItineraryIndex = null;
    this.itineraryForm.reset();
  }

  saveItineraryEntry() {
    if (this.itineraryForm.invalid || !this.request || !this.requestId) {
      this.itineraryForm.markAllAsTouched();
      return;
    }

    const formValue = { ...this.itineraryForm.value };

    if (!formValue.requiresHotel) {
      formValue.hotelName = null;
      formValue.checkIn = null;
      formValue.checkOut = null;
    }
    delete formValue.requiresHotel;

    const payload = {
      ...formValue,
      travelRequestId: this.requestId
    };

    if (this.editingItineraryIndex !== null) {
      // UPDATE EXISTING
      const existingEntry = this.itineraryEntries[this.editingItineraryIndex];
      this.itineraryService.updateItinerary(existingEntry.id, payload).subscribe({
        next: () => {
          this.toastService.show('Itinerary updated successfully', 'success');
          this.closeItineraryForm();
          this.loadItineraries(this.requestId!);
        },
        error: () => {
          this.toastService.show('Unable to update itinerary', 'error');
        }
      });
    } else {
      // CREATE NEW
      this.itineraryService.createItinerary(payload).subscribe({
        next: () => {
          this.toastService.show('Itinerary added successfully', 'success');
          this.closeItineraryForm();
          this.loadItineraries(this.requestId!);
        },
        error: () => {
          this.toastService.show('Unable to add itinerary', 'error');
        }
      });
    }
  }

  deleteItinerary(index: number) {
    if (!this.requestId) return;

    const entryToDelete = this.itineraryEntries[index];

    this.itineraryService.deleteItinerary(entryToDelete.id).subscribe({
      next: () => {
        this.toastService.show('Itinerary removed', 'info');
        this.loadItineraries(this.requestId!);
      },
      error: () => {
        this.toastService.show('Unable to remove itinerary', 'error');
      }
    });
  }



  completeTrip() {
    if (!this.requestId || !this.canCompleteTrip) return;

    this.travelService.updateRequest(this.requestId, { 
      ...this.request, 
      status: 'COMPLETED' 
    }).subscribe({
      next: () => {
        this.travelService.completeTrip(this.requestId!);
        this.toastService.show('Trip marked as completed', 'success');
        this.loadRequestData(this.requestId!);
      },
      error: () => {
        this.toastService.show('Unable to complete trip', 'error');
      }
    });
  }

}
