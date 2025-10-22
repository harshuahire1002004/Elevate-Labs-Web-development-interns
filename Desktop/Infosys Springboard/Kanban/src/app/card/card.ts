import { Component, Input, Output, EventEmitter, Renderer2, ElementRef, AfterViewInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Task } from '../models/kanban.model';
import { NotificationService } from '../services/notification.service';

@Component({
  selector: 'app-card',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './card.html',
  styleUrls: ['./card.css']
})
export class CardComponent implements AfterViewInit {
  @Input() task!: Task;
  @Input() columnName!: string; // For notifications
  @Input() animationType: 'added' | 'updated' | 'deleted' | null = null; // For dynamic animations

  @Output() edit = new EventEmitter<Task>();
  @Output() delete = new EventEmitter<Task>();

  constructor(
    private notification: NotificationService,
    private el: ElementRef,
    private renderer: Renderer2
  ) {}

  ngAfterViewInit() {
    if (this.animationType) {
      this.applyAnimation(this.animationType);
    }
  }

  applyAnimation(type: 'added' | 'updated' | 'deleted') {
    const classMap = {
      added: 'task-added',
      updated: 'task-updated',
      deleted: 'task-deleted'
    };
    const className = classMap[type];

    if (className) {
      const card = this.el.nativeElement.querySelector('.task-card');
      this.renderer.addClass(card, className);

      // Remove class after animation ends to allow re-triggering
      setTimeout(() => {
        this.renderer.removeClass(card, className);
      }, 600);
    }
  }

  onEditTask() {
    this.edit.emit(this.task);
    this.notification.show(`Task "${this.task.title}" edited in "${this.columnName}"!`, 'info');
    this.applyAnimation('updated');
  }

  onDeleteTask() {
    this.delete.emit(this.task);
    this.notification.show(`Task "${this.task.title}" deleted from "${this.columnName}"!`, 'error');
    this.applyAnimation('deleted');
  }

  onAddTask() {
    this.notification.show(`Task "${this.task.title}" added to "${this.columnName}"!`, 'success');
    this.applyAnimation('added');
  }
}
