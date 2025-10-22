import { Component, Inject } from '@angular/core';
import { MAT_SNACK_BAR_DATA } from '@angular/material/snack-bar';
import { CommonModule } from '@angular/common';
import { trigger, state, style, transition, animate } from '@angular/animations';
import { NotificationData } from './notification.model';

@Component({
  selector: 'app-notification-toast',
  standalone: true, // ✅ mark as standalone
  imports: [CommonModule], // ✅ import CommonModule for ngClass
  template: `
    <div class="toast-container" [ngClass]="data.type" [@slideInOut]>
      <span class="icon">{{ data.icon }}</span>
      <span class="message">{{ data.message }}</span>
    </div>
  `,
  styles: [`
    .toast-container {
      display: flex;
      align-items: center;
      padding: 12px 16px;
      border-radius: 8px;
      color: white;
      font-weight: 500;
      box-shadow: 0 2px 8px rgba(0,0,0,0.2);
      min-width: 250px;
      margin: 5px 0;
    }
    .toast-container.success { background: linear-gradient(90deg, #4caf50, #81c784); }
    .toast-container.info    { background: linear-gradient(90deg, #2196f3, #64b5f6); }
    .toast-container.warn    { background: linear-gradient(90deg, #ff9800, #ffb74d); }
    .toast-container.error   { background: linear-gradient(90deg, #f44336, #e57373); }
    .icon { margin-right: 10px; font-size: 20px; }
    .message { font-size: 14px; flex: 1; }
  `],
  animations: [
    trigger('slideInOut', [
      state('void', style({ transform: 'translateX(100%)', opacity: 0 })),
      transition(':enter', [
        animate('300ms ease-out', style({ transform: 'translateX(0)', opacity: 1 }))
      ]),
      transition(':leave', [
        animate('300ms ease-in', style({ transform: 'translateX(100%)', opacity: 0 }))
      ])
    ])
  ]
})
export class NotificationToastComponent {
  constructor(@Inject(MAT_SNACK_BAR_DATA) public data: NotificationData) {}
}
