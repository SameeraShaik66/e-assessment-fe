import { Injectable } from '@angular/core';
import { Subject } from 'rxjs';

export type ToastType = 'success' | 'error' | 'info' | 'warning';

export interface Toast {
  message: string;
  type: ToastType;
}

@Injectable({
  providedIn: 'root' // 👈 GLOBAL
})
export class ToastService {

  private toastSubject = new Subject<Toast>();
  toast$ = this.toastSubject.asObservable();

  success(message: string) {
    this.toastSubject.next({ message, type: 'success' });
  }

  error(message: string) {
    this.toastSubject.next({ message, type: 'error' });
  }

  info(message: string) {
    this.toastSubject.next({ message, type: 'info' });
  }

  warning(message: string) {
    this.toastSubject.next({ message, type: 'warning' });
  }
}
