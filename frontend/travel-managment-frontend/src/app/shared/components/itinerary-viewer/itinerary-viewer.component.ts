import { Component, Input, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ItineraryService } from '../../../core/services/itinerary.service';
import { ItineraryItem } from '../../../core/models/travel-request.model';

@Component({
  selector: 'app-itinerary-viewer',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './itinerary-viewer.component.html'
})
export class ItineraryViewerComponent implements OnInit {
  @Input({ required: true }) requestId!: number;
  
  private itineraryService = inject(ItineraryService);
  
  itineraryItems: ItineraryItem[] = [];
  isLoading = true;

  ngOnInit() {
    if (this.requestId) {
      this.loadItinerary();
    }
  }

  loadItinerary() {
    this.isLoading = true;
    this.itineraryService.getItinerariesByRequestId(this.requestId).subscribe({
      next: (items: ItineraryItem[]) => {
        this.itineraryItems = items || [];
        this.isLoading = false;
      },
      error: () => {
        console.error('Failed to load itineraries for viewer');
        this.isLoading = false;
      }
    });
  }

  modeIcon(mode: string): string {
    const icons: Record<string, string> = {
      Flight: 'bi-airplane',
      Train: 'bi-train-front',
      Bus: 'bi-bus-front'
    };
    return icons[mode] ?? 'bi-bus-front';
  }
}
