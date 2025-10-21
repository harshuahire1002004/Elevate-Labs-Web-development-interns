import { Component } from '@angular/core';
import { KanbanComponent } from './kanban/kanban';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { DragDropModule } from '@angular/cdk/drag-drop';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [
    CommonModule,   // For *ngFor, *ngIf
    FormsModule,    // For ngModel
    DragDropModule, // For cdkDropList, cdkDrag
    KanbanComponent
  ],
  template: `<app-kanban></app-kanban>`,
  styleUrls: ['./app.css']
})
export class AppComponent {
  title = 'kanban-task-manager';
}
