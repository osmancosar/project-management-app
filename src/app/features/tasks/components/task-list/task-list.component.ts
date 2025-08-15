// src/app/features/tasks/components/task-list/task-list.component.ts
import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule, NgIf, NgFor } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { Subscription } from 'rxjs';
import { AuthService } from '../../../../core/services/auth.service';
import { TaskService } from '../../services/task.service';
import type { User } from '../../../../core/services/auth.service';
import type { Task, TaskAssignee, TaskComment, TaskTimeLog, CreateTaskData } from '../../services/task.service';

interface TaskStats {
  totalTasks: number;
  completedTasks: number;
  inProgressTasks: number;
  todoTasks: number;
  backlogTasks: number;
  overdueTasks: number;
  totalTimeLogged: number;
  averageCompletionTime: number;
  tasksCompletedThisWeek: number;
}

interface FilterOptions {
  search: string;
  status: string;
  priority: string;
  type: string;
  assignee: string;
  project: string;
  label: string;
  dueDate: string;
  sortBy: 'created' | 'updated' | 'dueDate' | 'priority' | 'title';
  sortOrder: 'asc' | 'desc';
  itemsPerPage: number;
  currentPage: number;
}

@Component({
  selector: 'app-task-list',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule, NgIf, NgFor],
  templateUrl: './task-list.component.html',
  styleUrls: ['./task-list.component.scss']
})
export class TaskListComponent implements OnInit, OnDestroy {
  tasks: Task[] = [];
  filteredTasks: Task[] = [];
  selectedTasks: Set<string> = new Set();
  currentUser: User | null = null;
  private subscription: Subscription = new Subscription();
  
  // Task Modal Form
  taskForm: FormGroup;
  availableProjects: any[] = [];
  availableAssignees: TaskAssignee[] = [];
  
  stats: TaskStats = {
    totalTasks: 0,
    completedTasks: 0,
    inProgressTasks: 0,
    todoTasks: 0,
    backlogTasks: 0,
    overdueTasks: 0,
    totalTimeLogged: 0,
    averageCompletionTime: 0,
    tasksCompletedThisWeek: 0
  };

  filters: FilterOptions = {
    search: '',
    status: '',
    priority: '',
    type: '',
    assignee: '',
    project: '',
    label: '',
    dueDate: '',
    sortBy: 'created',
    sortOrder: 'desc',
    itemsPerPage: 20,
    currentPage: 1
  };

  // UI State
  isLoading = false;
  isSubmitting = false;
  viewMode: 'list' | 'kanban' | 'calendar' = 'list';
  showBulkActions = false;
  showTaskModal = false;
  showDeleteConfirm = false;
  editingTask: Task | null = null;
  taskToDelete: Task | null = null;

  // Kanban Columns
  kanbanColumns = [
    { id: 'backlog', title: 'Backlog', color: '#6c757d', limit: null },
    { id: 'todo', title: 'Yapılacak', color: '#fd7e14', limit: 10 },
    { id: 'in-progress', title: 'Devam Ediyor', color: '#0d6efd', limit: 5 },
    { id: 'review', title: 'İnceleme', color: '#6f42c1', limit: 3 },
    { id: 'completed', title: 'Tamamlandı', color: '#198754', limit: null }
  ];

  // Options
  statusOptions: any[] = [];
  priorityOptions: any[] = [];
  typeOptions: any[] = [];

  constructor(
    private router: Router,
    private authService: AuthService,
    private taskService: TaskService,
    private fb: FormBuilder
  ) {
    this.taskForm = this.createTaskForm();
  }

  ngOnInit(): void {
    this.currentUser = this.authService.getCurrentUser();
    this.loadOptions();
    this.loadTasks();
  }

  ngOnDestroy(): void {
    this.subscription.unsubscribe();
  }

  private createTaskForm(): FormGroup {
    const today = new Date().toISOString().split('T')[0];
    const nextWeek = new Date();
    nextWeek.setDate(nextWeek.getDate() + 7);
    const defaultDueDate = nextWeek.toISOString().split('T')[0];

    return this.fb.group({
      title: ['', [Validators.required, Validators.minLength(3), Validators.maxLength(100)]],
      description: ['', [Validators.required, Validators.minLength(10)]],
      priority: ['medium', Validators.required],
      type: ['task', Validators.required],
      projectId: ['', Validators.required],
      assigneeId: [''],
      dueDate: [defaultDueDate],
      estimatedHours: [null, [Validators.min(0.5), Validators.max(100)]],
      storyPoints: [null, [Validators.min(1), Validators.max(100)]],
      labels: ['']
    });
  }

  private loadOptions(): void {
    this.statusOptions = this.taskService.getStatusOptions();
    this.priorityOptions = this.taskService.getPriorityOptions();
    this.typeOptions = this.taskService.getTypeOptions();
    this.availableProjects = this.taskService.getAvailableProjects();
    this.availableAssignees = this.taskService.getAvailableAssignees();
  }

  private loadTasks(): void {
    this.isLoading = true;
    
    this.subscription.add(
      this.taskService.getTasks().subscribe(tasks => {
        this.tasks = tasks;
        this.applyFilters();
        this.calculateStats();
        this.isLoading = false;
      })
    );
  }

  private calculateStats(): void {
    this.stats.totalTasks = this.tasks.length;
    this.stats.completedTasks = this.tasks.filter(t => t.status === 'completed').length;
    this.stats.inProgressTasks = this.tasks.filter(t => t.status === 'in-progress').length;
    this.stats.todoTasks = this.tasks.filter(t => t.status === 'todo').length;
    this.stats.backlogTasks = this.tasks.filter(t => t.status === 'backlog').length;
    
    // Gecikmiş görevler
    const today = new Date();
    this.stats.overdueTasks = this.tasks.filter(t => 
      t.dueDate && new Date(t.dueDate) < today && t.status !== 'completed'
    ).length;

    // Toplam zaman
    this.stats.totalTimeLogged = this.tasks.reduce((sum, task) => 
      sum + task.timeLogs.reduce((timeSum, log) => timeSum + log.timeSpent, 0), 0
    );

    // Bu hafta tamamlanan görevler
    const oneWeekAgo = new Date();
    oneWeekAgo.setDate(oneWeekAgo.getDate() - 7);
    this.stats.tasksCompletedThisWeek = this.tasks.filter(t => 
      t.completedAt && new Date(t.completedAt) >= oneWeekAgo
    ).length;

    // Ortalama tamamlanma süresi (saat)
    const completedTasks = this.tasks.filter(t => t.status === 'completed');
    if (completedTasks.length > 0) {
      const totalHours = completedTasks.reduce((sum, task) => sum + task.actualHours, 0);
      this.stats.averageCompletionTime = totalHours / completedTasks.length;
    }
  }

  applyFilters(): void {
    let filtered = [...this.tasks];

    // Arama filtresi
    if (this.filters.search) {
      const search = this.filters.search.toLowerCase();
      filtered = filtered.filter(task => 
        task.title.toLowerCase().includes(search) ||
        task.description.toLowerCase().includes(search) ||
        task.projectName.toLowerCase().includes(search) ||
        task.assignee?.name.toLowerCase().includes(search) ||
        task.labels.some(label => label.toLowerCase().includes(search))
      );
    }

    // Diğer filtreler
    if (this.filters.status) {
      filtered = filtered.filter(task => task.status === this.filters.status);
    }

    if (this.filters.priority) {
      filtered = filtered.filter(task => task.priority === this.filters.priority);
    }

    if (this.filters.type) {
      filtered = filtered.filter(task => task.type === this.filters.type);
    }

    if (this.filters.assignee) {
      filtered = filtered.filter(task => task.assignee?.name === this.filters.assignee);
    }

    if (this.filters.project) {
      filtered = filtered.filter(task => task.projectName === this.filters.project);
    }

    // Sıralama
    filtered.sort((a, b) => {
      let aValue: any;
      let bValue: any;

      switch (this.filters.sortBy) {
        case 'created':
          aValue = new Date(a.createdAt);
          bValue = new Date(b.createdAt);
          break;
        case 'updated':
          aValue = new Date(a.updatedAt);
          bValue = new Date(b.updatedAt);
          break;
        case 'dueDate':
          aValue = a.dueDate ? new Date(a.dueDate) : new Date('2099-12-31');
          bValue = b.dueDate ? new Date(b.dueDate) : new Date('2099-12-31');
          break;
        case 'priority':
          const priorityOrder = { 'urgent': 0, 'high': 1, 'medium': 2, 'low': 3 };
          aValue = priorityOrder[a.priority];
          bValue = priorityOrder[b.priority];
          break;
        case 'title':
          aValue = a.title;
          bValue = b.title;
          break;
        default:
          aValue = new Date(a.createdAt);
          bValue = new Date(b.createdAt);
      }

      if (aValue < bValue) return this.filters.sortOrder === 'asc' ? -1 : 1;
      if (aValue > bValue) return this.filters.sortOrder === 'asc' ? 1 : -1;
      return 0;
    });

    this.filteredTasks = filtered;
    this.filters.currentPage = 1;
  }

  // Task Modal Actions
  addNewTask(): void {
    this.editingTask = null;
    this.taskForm.reset();
    
    // Default values
    const today = new Date().toISOString().split('T')[0];
    const nextWeek = new Date();
    nextWeek.setDate(nextWeek.getDate() + 7);
    const defaultDueDate = nextWeek.toISOString().split('T')[0];
    
    this.taskForm.patchValue({
      priority: 'medium',
      type: 'task',
      dueDate: defaultDueDate
    });
    
    this.showTaskModal = true;
  }

  editTask(task: Task): void {
    this.editingTask = { ...task };
    
    // Form'u mevcut task verileriyle doldur
    this.taskForm.patchValue({
      title: task.title,
      description: task.description,
      priority: task.priority,
      type: task.type,
      projectId: task.projectId,
      assigneeId: task.assignee?.id || '',
      dueDate: task.dueDate || '',
      estimatedHours: task.estimatedHours || null,
      storyPoints: task.storyPoints || null,
      labels: task.labels.join(', ')
    });
    
    this.showTaskModal = true;
  }

  onTaskSubmit(): void {
    if (this.taskForm.valid) {
      this.isSubmitting = true;
      
      const formValue = this.taskForm.value;
      const labelsArray = formValue.labels 
        ? formValue.labels.split(',').map((label: string) => label.trim()).filter((label: string) => label)
        : [];

      if (this.editingTask) {
        // Güncelleme işlemi
        const updates = {
          title: formValue.title,
          description: formValue.description,
          priority: formValue.priority,
          type: formValue.type,
          projectId: formValue.projectId,
          assignee: formValue.assigneeId ? this.availableAssignees.find(a => a.id === formValue.assigneeId) : undefined,
          projectName: this.availableProjects.find(p => p.id === formValue.projectId)?.name || '',
          dueDate: formValue.dueDate || undefined,
          estimatedHours: formValue.estimatedHours || undefined,
          storyPoints: formValue.storyPoints || undefined,
          labels: labelsArray
        };

        this.taskService.updateTask(this.editingTask.id, updates);
      } else {
        // Yeni görev ekleme
        const selectedProject = this.availableProjects.find(p => p.id === formValue.projectId);
        const selectedAssignee = formValue.assigneeId ? this.availableAssignees.find(a => a.id === formValue.assigneeId) : undefined;

        const taskData = {
          title: formValue.title,
          description: formValue.description,
          status: 'todo' as const,
          priority: formValue.priority,
          type: formValue.type,
          projectId: formValue.projectId,
          projectName: selectedProject?.name || 'Bilinmeyen Proje',
          assignee: selectedAssignee,
          labels: labelsArray,
          dueDate: formValue.dueDate || undefined,
          estimatedHours: formValue.estimatedHours || undefined,
          storyPoints: formValue.storyPoints || undefined
        };

        this.taskService.addTask(taskData);
      }

      // Modal'ı kapat
      setTimeout(() => {
        this.isSubmitting = false;
        this.showTaskModal = false;
        this.editingTask = null;
      }, 500);
    } else {
      this.markFormGroupTouched();
    }
  }

  closeTaskModal(): void {
    this.showTaskModal = false;
    this.editingTask = null;
    this.taskForm.reset();
  }

  deleteTask(task: Task): void {
    this.taskToDelete = task;
    this.showDeleteConfirm = true;
  }

  confirmDelete(): void {
    if (this.taskToDelete) {
      this.taskService.deleteTask(this.taskToDelete.id);
      this.showDeleteConfirm = false;
      this.taskToDelete = null;
    }
  }

  // Form validation helpers
  private markFormGroupTouched(): void {
    Object.keys(this.taskForm.controls).forEach(key => {
      const control = this.taskForm.get(key);
      control?.markAsTouched();
    });
  }

  isFieldInvalid(fieldName: string): boolean {
    const field = this.taskForm.get(fieldName);
    return !!(field && field.invalid && (field.dirty || field.touched));
  }

  getFieldError(fieldName: string): string {
    const field = this.taskForm.get(fieldName);
    if (field?.errors) {
      if (field.errors['required']) return `${this.getFieldLabel(fieldName)} gereklidir`;
      if (field.errors['minlength']) return `En az ${field.errors['minlength'].requiredLength} karakter olmalıdır`;
      if (field.errors['maxlength']) return `En fazla ${field.errors['maxlength'].requiredLength} karakter olabilir`;
      if (field.errors['min']) return `Minimum değer ${field.errors['min'].min} olmalıdır`;
      if (field.errors['max']) return `Maksimum değer ${field.errors['max'].max} olmalıdır`;
    }
    return '';
  }

  private getFieldLabel(fieldName: string): string {
    const labels: { [key: string]: string } = {
      title: 'Görev başlığı',
      description: 'Görev açıklaması',
      priority: 'Öncelik',
      type: 'Görev tipi',
      projectId: 'Proje',
      estimatedHours: 'Tahmini süre',
      storyPoints: 'Story puanı'
    };
    return labels[fieldName] || fieldName;
  }

  // Pagination
  get paginatedTasks(): Task[] {
    const start = (this.filters.currentPage - 1) * this.filters.itemsPerPage;
    const end = start + this.filters.itemsPerPage;
    return this.filteredTasks.slice(start, end);
  }

  get totalPages(): number {
    return Math.ceil(this.filteredTasks.length / this.filters.itemsPerPage);
  }

  get pageNumbers(): number[] {
    const pages = [];
    for (let i = 1; i <= this.totalPages; i++) {
      pages.push(i);
    }
    return pages;
  }

  // Kanban Methods
  getTasksByStatus(status: string): Task[] {
    return this.filteredTasks.filter(task => task.status === status);
  }

  // Task Actions
  viewTask(taskId: string): void {
    this.router.navigate(['/tasks', taskId]);
  }

  // Selection methods
  toggleTaskSelection(taskId: string): void {
    if (this.selectedTasks.has(taskId)) {
      this.selectedTasks.delete(taskId);
    } else {
      this.selectedTasks.add(taskId);
    }
    this.showBulkActions = this.selectedTasks.size > 0;
  }

  // Utility methods
  getStatusInfo(status: string) {
    return this.statusOptions.find(s => s.value === status) || this.statusOptions[0];
  }

  getPriorityInfo(priority: string) {
    return this.priorityOptions.find(p => p.value === priority) || this.priorityOptions[3];
  }

  getTypeInfo(type: string) {
    return this.typeOptions.find(t => t.value === type) || this.typeOptions[3];
  }

  formatDate(dateString: string): string {
    return new Date(dateString).toLocaleDateString('tr-TR');
  }

  formatTime(minutes: number): string {
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    return hours > 0 ? `${hours}s ${mins}dk` : `${mins}dk`;
  }

  isOverdue(task: Task): boolean {
    if (!task.dueDate) return false;
    return new Date(task.dueDate) < new Date() && task.status !== 'completed';
  }

  getDaysUntilDue(task: Task): number {
    if (!task.dueDate) return 999;
    const today = new Date();
    const due = new Date(task.dueDate);
    const diffTime = due.getTime() - today.getTime();
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  }

  resetFilters(): void {
    this.filters = {
      search: '',
      status: '',
      priority: '',
      type: '',
      assignee: '',
      project: '',
      label: '',
      dueDate: '',
      sortBy: 'created',
      sortOrder: 'desc',
      itemsPerPage: 20,
      currentPage: 1
    };
    this.applyFilters();
  }

  goBack(): void {
    this.router.navigate(['/dashboard']);
  }

  // Template için Math metodları
  mathAbs(value: number): number {
    return Math.abs(value);
  }

  mathCeil(value: number): number {
    return Math.ceil(value);
  }

  // Tamamlanan alt görev sayısını getir
  getCompletedSubtasksCount(task: Task): number {
    return task.subtasks.filter(subtask => subtask.status === 'completed').length;
  }
}
