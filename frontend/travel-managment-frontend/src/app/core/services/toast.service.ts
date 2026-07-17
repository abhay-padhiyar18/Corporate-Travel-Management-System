import { Injectable, signal } from '@angular/core';

export interface Toast {
  id: number;
  message: string;
  type: 'success' | 'error' | 'info' | 'warning';
}

@Injectable({
  providedIn: 'root'
})
export class ToastService {
  private toastsSignal = signal<Toast[]>([]);
  private idCounter = 0;

  get toasts() {
    return this.toastsSignal();
  }

  show(message: string, type: 'success' | 'error' | 'info' | 'warning' = 'info') {
    const id = this.idCounter++;
    const toast: Toast = { id, message, type };
    this.toastsSignal.update(t => [...t, toast]);

    setTimeout(() => {
      this.remove(id);
    }, 3000);
  }

  remove(id: number) {
    this.toastsSignal.update(t => t.filter(toast => toast.id !== id));
  }
}
