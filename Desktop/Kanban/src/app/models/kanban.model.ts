// src/app/models/kanban.model.ts

export interface Task {
  id: string;                     // unique identifier
  title: string;                  // short title of the task
  description?: string;           // optional description
  priority?: 'LOW' | 'MEDIUM' | 'HIGH'; // task priority
  dueDate?: Date;                 // optional deadline
  createdAt?: Date;               // when task was created
}

export interface Column {
  id: string;        // unique column ID
  name: string;      // column name (e.g., TO-DO, DONE)
  tasks: Task[];     // tasks inside this column
}
