import { Component, inject, signal } from '@angular/core';
import { Auth, authState } from '@angular/fire/auth';
import { toSignal } from '@angular/core/rxjs-interop';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../services/auth-service';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-home',
  imports: [FormsModule, CommonModule],
  templateUrl: './home.html',
  styleUrl: './home.css',
})
export class Home {
  private readonly auth = inject(Auth);
  private readonly authService = inject(AuthService);
  private readonly authState$ = authState(this.auth);

  protected readonly currentUser = toSignal(this.authState$);
  protected readonly welcomeMessage = signal('Welcome to Task Manager');
  protected readonly userName = signal<string>('User');

  protected readonly taskName = this.authService.taskName;
  protected readonly deadline = this.authService.deadline;
  protected readonly description = this.authService.description;
  protected readonly priority = this.authService.priority;
  showForm = false;
  tasks = signal<any[]>([]);
  editingTaskId: string | null = null;

  showAddTaskForm() {
    this.editingTaskId = null;
    this.resetForm();
    this.showForm = true;
    console.log('Add Task button clicked');
  }

  showEditTaskForm(task: any) {
    this.editingTaskId = task.id;
    this.taskName.set(task.name);
    this.deadline.set(task.deadline);
    this.description.set(task.description);
    this.priority.set(task.priority);
    this.showForm = true;
    console.log('Edit Task clicked', task);
  }

  resetForm() {
    this.taskName.set('');
    this.deadline.set('');
    this.description.set('');
    this.priority.set('medium');
  }

  async addTask(): Promise<void> {
    if (this.editingTaskId) {
      // Update existing task
      await this.authService.updateTask(this.editingTaskId, {
        name: this.taskName(),
        deadline: this.deadline(),
        description: this.description(),
        priority: this.priority()
      });
      console.log('Task updated');
    } else {
      // Add new task
      await this.authService.addTask();
      console.log('Task added');
    }
    this.resetForm();
    this.getTasks();
    this.showForm = false;
  }

  async deleteTask(taskId: string): Promise<void> {
    if (confirm('Are you sure you want to delete this task?')) {
      await this.authService.deleteTask(taskId);
      console.log('Task deleted');
      this.getTasks();
    }
  }

  async toggleTaskStatus(task: any): Promise<void> {
    await this.authService.updateTask(task.id, {
      completed: !task.completed
    });
    console.log('Task status toggled');
    this.getTasks();
  }

  ngOnInit(): void {
    this.loadUserData();
    this.getTasks();
  }

  async loadUserData(): Promise<void> {
    const currentUser = this.auth.currentUser;
    if (currentUser) {
      const userData = await this.authService.getUserData(currentUser.uid);
      if (userData && userData.displayName) {
        this.userName.set(userData.displayName);
      }
    }
  }

  async getTasks(): Promise<void> {
    // Placeholder for fetching tasks from Firestore
    this.tasks.set(await this.authService.getTasks());
    console.log('Fetching tasks (not yet implemented)');
  }

}
