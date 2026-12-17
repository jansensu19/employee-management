import { Injectable, signal } from '@angular/core';

export interface ToastMessage {
  text: string;
  type: 'warning' | 'danger' | 'success';
}

@Injectable({ providedIn: 'root' })
export class ToastService {
  toast = signal<ToastMessage | null>(null);
  private timer?: ReturnType<typeof setTimeout>;

  show(text: string, type: ToastMessage['type']): void {
    clearTimeout(this.timer);
    this.toast.set({ text, type });
    this.timer = setTimeout(() => this.toast.set(null), 3000);
  }

  dismiss(): void {
    clearTimeout(this.timer);
    this.toast.set(null);
  }
}
