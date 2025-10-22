import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { DragDropModule, CdkDragDrop, moveItemInArray, transferArrayItem } from '@angular/cdk/drag-drop';
import { Column, Task } from '../models/kanban.model';
import { CardComponent } from '../card/card';
import { NotificationService } from '../services/notification.service';

@Component({
  selector: 'app-column',
  standalone: true,
  imports: [CommonModule, FormsModule, DragDropModule, CardComponent],
  templateUrl: './column.html',
  styleUrls: ['./column.css']
})
export class ColumnComponent {
  @Input() column!: Column;
  @Input() allColumns: Column[] = [];

  @Output() removeColumn = new EventEmitter<string>();
  @Output() editColumnName = new EventEmitter<{ id: string, name: string }>();
  @Output() openTask = new EventEmitter<{ column: Column, task?: Task }>();
  @Output() columnChanged = new EventEmitter<void>();

  isEditingColumn = false;
  editedColumnName = '';

  constructor(private notification: NotificationService) {}

  startEditingColumn() {
    this.isEditingColumn = true;
    this.editedColumnName = this.column.name;
  }

  saveColumnName() {
    if (!this.editedColumnName.trim()) return;

    // Check duplicate
    const duplicate = this.allColumns.find(c => c.name.toLowerCase() === this.editedColumnName.trim().toLowerCase() && c.id !== this.column.id);
    if (duplicate) {
      this.notification.show('Duplicate column name!', 'error');
      return;
    }

    this.column.name = this.editedColumnName;
    this.editColumnName.emit({ id: this.column.id, name: this.column.name });
    this.isEditingColumn = false;
    this.notification.show(`Column renamed to "${this.column.name}"!`, 'info');
  }

  deleteColumn() {
    this.removeColumn.emit(this.column.id);
    this.notification.show(`Column "${this.column.name}" deleted!`, 'warn');
  }

  openTaskForm(task?: Task) {
    this.openTask.emit({ column: this.column, task });
  }

  deleteTask(taskId: string) {
    const task = this.column.tasks.find(t => t.id === taskId);
    if (task) {
      this.column.tasks = this.column.tasks.filter(t => t.id !== taskId);
      this.notification.show(`Task "${task.title}" deleted from "${this.column.name}"`, 'warn');
      this.columnChanged.emit();
    }
  }

  drop(event: CdkDragDrop<Task[]>) {
  if (event.previousContainer === event.container) {
    moveItemInArray(this.column.tasks, event.previousIndex, event.currentIndex);
    this.notification.show(`Task "${this.column.tasks[event.currentIndex].title}" reordered in "${this.column.name}"`, 'info');
  } else {
    const task = event.previousContainer.data[event.previousIndex];
    
    // Find source column by matching previousContainer ID
    const sourceColumn = this.allColumns.find(c => 'task-list-' + c.id === event.previousContainer.id);

    transferArrayItem(
      event.previousContainer.data,
      event.container.data,
      event.previousIndex,
      event.currentIndex
    );

    this.notification.show(
      `Task "${task.title}" moved from "${sourceColumn?.name}" to "${this.column.name}"`,
      'info'
    );
  }
  this.columnChanged.emit();
}

  getTaskConnectedIds() {
    return this.allColumns.map(c => 'task-list-' + c.id);
  }
}
