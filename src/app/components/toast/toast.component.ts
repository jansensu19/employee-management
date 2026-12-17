import { Component, inject } from '@angular/core';
import { ToastService } from '../../services/toast.service';

@Component({
  imports: [],
  selector: 'app-toast',
  styleUrl: './toast-component.scss',
  templateUrl: './toast-component.html',
})
export class Toast {
  toastService = inject(ToastService);
}
