import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { DragDropModule, CdkDragDrop, moveItemInArray } from '@angular/cdk/drag-drop';
import { ColumnComponent } from '../column/column';
import { Column, Task } from '../models/kanban.model';
import { MatSnackBarModule } from '@angular/material/snack-bar';
import { NotificationService } from '../services/notification.service';

@Component({
  selector: 'app-kanban',
  standalone: true,
  imports: [CommonModule, FormsModule, DragDropModule, ColumnComponent, MatSnackBarModule],
  templateUrl: './kanban.html',
  styleUrls: ['./kanban.css']
})
export class KanbanComponent implements OnInit {
  columns: Column[] = [];
  showColumnForm = false;
  newColumnName = '';
  showTaskForm = false;
  isEditingTask = false;
  newTask: Task = { id: '', title: '', description: '', priority: 'LOW', dueDate: undefined, createdAt: new Date() };
  currentColumn: Column | null = null;

  // UI enhancements
  isDark: boolean = false;
  private readonly THEME_KEY = 'kanban_theme';

  constructor(private notification: NotificationService) {}

  ngOnInit(): void {
    this.load();
    this.notification.show('Board loaded successfully!', 'info');
    const storedTheme = localStorage.getItem(this.THEME_KEY);
    this.isDark = storedTheme === 'dark';
    this.applyTheme();
  }

  dropColumn(event: CdkDragDrop<Column[]>) {
    moveItemInArray(this.columns, event.previousIndex, event.currentIndex);
    this.save();
  }

  // Quick stats for header
  get totalTasks(): number {
    return this.columns.reduce((sum, c) => sum + c.tasks.length, 0);
  }

  toggleTheme(): void {
    this.isDark = !this.isDark;
    this.applyTheme();
  }

  private applyTheme(): void {
    const root = document.documentElement;
    const body = document.body;
    if (this.isDark) {
      root.classList.add('dark');
      body.classList.add('dark');
      localStorage.setItem(this.THEME_KEY, 'dark');
    } else {
      root.classList.remove('dark');
      body.classList.remove('dark');
      localStorage.setItem(this.THEME_KEY, 'light');
    }
  }

  save() {
    localStorage.setItem('kanban', JSON.stringify(this.columns));
  }

  load() {
    const data = localStorage.getItem('kanban');
    if (data) this.columns = JSON.parse(data);
    else this.columns = [
      { name: 'TO-DO', tasks: [], id: 'todo' },
      { name: 'IN PROGRESS', tasks: [], id: 'inprogress' },
      { name: 'DONE', tasks: [], id: 'done' }
    ];

    this.columns.forEach(col => {
      if (!col.id) col.id = col.name.toLowerCase().replace(/\s/g, '-');
    });
  }

  // Modal Close with Animation
  closeModal(modal: 'task' | 'column') {
    // prefer getElementsByClassName (more robust than document.querySelector when using selector string composition)
    const className = modal === 'task' ? 'task-form-modal' : 'column-form-modal';
    const els = document.getElementsByClassName(className);
    const modalEl = els.length ? (els[0] as HTMLElement) : null;

    // debug helper — will appear in browser console
    // eslint-disable-next-line no-console
    console.debug('Kanban.closeModal()', modal, 'found:', !!modalEl);

    if (modalEl) {
      // restart overlay animation if it was already applied
      modalEl.classList.remove('fade-out');
      // force reflow so the animation can be retriggered
      // eslint-disable-next-line @typescript-eslint/no-unused-expressions
      void modalEl.offsetWidth;
      modalEl.classList.add('fade-out');

      // also animate the inner form content (slide-out). support either .task-form-content or first <form>
      const contentEl = (modalEl.querySelector('.task-form-content') || modalEl.querySelector('form')) as HTMLElement | null;
      if (contentEl) {
        contentEl.classList.remove('fade-out');
        // force reflow
        // eslint-disable-next-line @typescript-eslint/no-unused-expressions
        void contentEl.offsetWidth;
        contentEl.classList.add('fade-out');
      }

      // wait for the CSS animation to finish, then update component state
      setTimeout(() => {
        if (modal === 'task') {
          this.showTaskForm = false;
          this.newTask = { id: '', title: '', description: '', priority: 'LOW', dueDate: undefined, createdAt: new Date() };
          this.currentColumn = null;
          this.isEditingTask = false;
        } else {
          this.showColumnForm = false;
          this.newColumnName = '';
        }
        // cleanup classes so next open works properly
        modalEl.classList.remove('fade-out');
        if (contentEl) contentEl.classList.remove('fade-out');
      }, 420); // match CSS (~400ms) + small buffer
    } else {
      // fallback: immediately close if element not present in DOM
      if (modal === 'task') {
        this.showTaskForm = false;
        this.newTask = { id: '', title: '', description: '', priority: 'LOW', dueDate: undefined, createdAt: new Date() };
        this.currentColumn = null;
        this.isEditingTask = false;
      } else {
        this.showColumnForm = false;
        this.newColumnName = '';
      }
    }
  }

  // Column Management
  openColumnForm() {
    this.showColumnForm = true;
    this.newColumnName = '';
  }

  saveColumn() {
    const trimmedName = this.newColumnName.trim();
    if (!trimmedName) return;

    // Check duplicate
    const duplicate = this.columns.some(
      col => col.name.toLowerCase() === trimmedName.toLowerCase()
    );
    if (duplicate) {
      this.notification.show(`Duplicate column "${trimmedName}"! Choose another name.`, 'error');
      const input = document.querySelector('input[name="columnName"]') as HTMLInputElement;
      if (input) {
        input.classList.add('shake');
        setTimeout(() => input.classList.remove('shake'), 500);
      }
      return;
    }

    const newColumn: Column = { id: Date.now().toString(), name: trimmedName, tasks: [] };
    this.columns.push(newColumn);
    this.save();
    this.notification.show(`Column "${trimmedName}" added!`, 'success');

    // try animated close; fallback ensures form state resets even if animation/DOM selection failed
    this.closeModal('column');

    // Fallback: ensure form closes (in case modal element wasn't found or animation failed)
    setTimeout(() => {
      this.showColumnForm = false;
      this.newColumnName = '';
    }, 500);
  }

  cancelColumnForm() {
    this.closeModal('column');
  }

  handleColumnDelete(columnId: string) {
    const column = this.columns.find(c => c.id === columnId);
    if (column) {
      this.columns = this.columns.filter(c => c.id !== columnId);
      this.save();
      this.notification.show(`Column "${column.name}" deleted!`, 'warn');
    }
  }

  handleColumnEdit(columnId: string, newName: string) {
    const column = this.columns.find(c => c.id === columnId);
    if (column) {
      column.name = newName;
      this.save();
      this.notification.show(`Column renamed to "${newName}"`, 'info');
    }
  }

  // Task Management
  openTaskForm(column: Column, task?: Task) {
    this.currentColumn = column;
    if (task) {
      this.newTask = { ...task };
      this.isEditingTask = true;
    } else {
      this.newTask = { id: '', title: '', description: '', priority: 'LOW', dueDate: undefined, createdAt: new Date() };
      this.isEditingTask = false;
    }
    this.showTaskForm = true;
  }

  saveTask() {
    if (!this.currentColumn || !this.newTask.title.trim()) return;

    if (this.isEditingTask) {
      const index = this.currentColumn.tasks.findIndex(t => t.id === this.newTask.id);
      if (index > -1) this.currentColumn.tasks[index] = { ...this.newTask };
      this.notification.show(`Task "${this.newTask.title}" updated in "${this.currentColumn.name}"`, 'info');
    } else {
      if (!this.newTask.id) this.newTask.id = Date.now().toString();
      this.currentColumn.tasks.push({ ...this.newTask });
      this.notification.show(`Task "${this.newTask.title}" added to "${this.currentColumn.name}"`, 'success');
    }

    this.save();

    // try animated close; fallback ensures form state resets even if animation/DOM selection failed
    this.closeModal('task');

    setTimeout(() => {
      this.showTaskForm = false;
      this.newTask = { id: '', title: '', description: '', priority: 'LOW', dueDate: undefined, createdAt: new Date() };
      this.currentColumn = null;
      this.isEditingTask = false;
    }, 500);
  }

  cancelTaskForm() {
    this.closeModal('task');
  }
}
