import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-card-widget',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './card-widget.component.html',styleUrl: './card-widget.component.scss'})
export class CardWidgetComponent {
  @Input() title: string = '';
  @Input() value: string | number = '';
  @Input() icon: string = '';
  @Input() theme: 'primary' | 'success' | 'warning' | 'danger' | 'info' | 'secondary' = 'primary';
  
  // Custom background for the whole card if requested
  @Input() backgroundClass: string = '';

  get iconBackgroundClass(): string {
    return `bg-${this.theme} bg-opacity-10`;
  }

  get iconColorClass(): string {
    return `text-${this.theme}`;
  }
}
