import { Injectable } from '@angular/core';
import { MatSnackBar } from '@angular/material/snack-bar';
import { NotificationToastComponent } from './notification-toast.component';
import { NotificationData } from './notification.model';

export type NotificationType = 'success' | 'info' | 'warn' | 'error';

@Injectable({
  providedIn: 'root',
})
export class NotificationService {
  constructor(private snackBar: MatSnackBar) {}

  show(message: string, type: NotificationType = 'info', duration = 3000) {
    const iconMap: Record<NotificationType, string> = {
      success: '✔️',
      info: 'ℹ️',
      warn: '⚠️',
      error: '❌'
    };

    const data: NotificationData = { message, type, icon: iconMap[type] };

    this.snackBar.openFromComponent(NotificationToastComponent, {
      data,
      duration,
      horizontalPosition: 'right',
      verticalPosition: 'top',
      panelClass: ['custom-snackbar'] // optional global styling
    });
  }
}
