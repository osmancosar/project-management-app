// src/app/features/tasks/services/task.service.ts
import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { AuthService } from '../../../core/services/auth.service';
import { ProjectService } from '../../project/services/project.service';

export interface TaskAssignee {
  id: string;
  name: string;
  avatar: string;
  email: string;
}

export interface TaskComment {
  id: string;
  content: string;
  author: TaskAssignee;
  createdAt: string;
  attachments?: string[];
}

export interface TaskTimeLog {
  id: string;
  description: string;
  timeSpent: number; // dakika
  loggedBy: TaskAssignee;
  loggedAt: string;
}

export interface Task {
  id: string;
  title: string;
  description: string;
  status: 'backlog' | 'todo' | 'in-progress' | 'review' | 'completed' | 'cancelled';
  priority: 'urgent' | 'high' | 'medium' | 'low';
  type: 'bug' | 'feature' | 'improvement' | 'task' | 'epic';
  projectId: string;
  projectName: string;
  assignee?: TaskAssignee;
  reporter: TaskAssignee;
  labels: string[];
  dueDate?: string;
  createdAt: string;
  updatedAt: string;
  estimatedHours?: number;
  actualHours: number;
  completedAt?: string;
  subtasks: Task[];
  comments: TaskComment[];
  timeLogs: TaskTimeLog[];
  attachments: string[];
  blockedBy?: string[];
  blocks?: string[];
  epic?: string;
  sprint?: string;
  storyPoints?: number;
}

export interface CreateTaskData {
  title: string;
  description: string;
  priority: Task['priority'];
  type: Task['type'];
  projectId: string;
  assigneeId?: string;
  labels?: string[];
  dueDate?: string;
  estimatedHours?: number;
  storyPoints?: number;
}

@Injectable({
  providedIn: 'root'
})
export class TaskService {
  private tasksSubject = new BehaviorSubject<Task[]>([]);
  public tasks$ = this.tasksSubject.asObservable();

  constructor(
    private authService: AuthService,
    private projectService: ProjectService
  ) {
    this.loadInitialData();
  }

  private loadInitialData(): void {
    const currentUser = this.authService.getCurrentUser();
    
    if (!currentUser) {
      this.tasksSubject.next([]);
      return;
    }

    // Demo data - gerçek uygulamada API'den gelecek
    const demoTasks: Task[] = [
      {
        id: '1',
        title: 'Kullanıcı giriş sistemi implementasyonu',
        description: 'JWT tabanlı authentication sistemi geliştirme. Login, logout, token refresh işlemleri dahil.',
        status: 'completed',
        priority: 'high',
        type: 'feature',
        projectId: '1',
        projectName: 'E-Ticaret Platformu',
        assignee: {
          id: '3',
          name: 'Mehmet Kaya',
          avatar: 'https://ui-avatars.com/api/?name=Mehmet+Kaya&background=2ecc71&color=fff',
          email: 'mehmet@projehub.com'
        },
        reporter: {
          id: currentUser.id,
          name: `${currentUser.firstName} ${currentUser.lastName}`,
          avatar: 'https://ui-avatars.com/api/?name=User&background=667eea&color=fff',
          email: currentUser.email
        },
        labels: ['Backend', 'Security', 'Auth'],
        dueDate: '2024-11-15',
        createdAt: '2024-10-20',
        updatedAt: '2024-11-08',
        estimatedHours: 8,
        actualHours: 10,
        completedAt: '2024-11-08',
        subtasks: [],
        comments: [],
        timeLogs: [],
        attachments: [],
        storyPoints: 8
      },
      {
        id: '2',
        title: 'Ürün katalog sayfası tasarımı',
        description: 'Responsive ürün listesi, filtreleme ve arama özellikleri. Grid ve liste görünümü.',
        status: 'in-progress',
        priority: 'high',
        type: 'feature',
        projectId: '1',
        projectName: 'E-Ticaret Platformu',
        assignee: {
          id: '2',
          name: 'Ayşe Demir',
          avatar: 'https://ui-avatars.com/api/?name=Ayse+Demir&background=764ba2&color=fff',
          email: 'ayse@projehub.com'
        },
        reporter: {
          id: currentUser.id,
          name: `${currentUser.firstName} ${currentUser.lastName}`,
          avatar: 'https://ui-avatars.com/api/?name=User&background=667eea&color=fff',
          email: currentUser.email
        },
        labels: ['Frontend', 'UI', 'React'],
        dueDate: '2024-11-20',
        createdAt: '2024-10-25',
        updatedAt: '2024-11-09',
        estimatedHours: 12,
        actualHours: 6,
        subtasks: [],
        comments: [],
        timeLogs: [],
        attachments: [],
        storyPoints: 13
      },
      {
        id: '3',
        title: 'Mobil responsive düzenlemeler',
        description: 'Tüm sayfaların mobil cihazlarda düzgün görünmesi için responsive düzenlemeler.',
        status: 'todo',
        priority: 'medium',
        type: 'improvement',
        projectId: '1',
        projectName: 'E-Ticaret Platformu',
        assignee: {
          id: '2',
          name: 'Ayşe Demir',
          avatar: 'https://ui-avatars.com/api/?name=Ayse+Demir&background=764ba2&color=fff',
          email: 'ayse@projehub.com'
        },
        reporter: {
          id: currentUser.id,
          name: `${currentUser.firstName} ${currentUser.lastName}`,
          avatar: 'https://ui-avatars.com/api/?name=User&background=667eea&color=fff',
          email: currentUser.email
        },
        labels: ['Frontend', 'Mobile', 'CSS'],
        dueDate: '2024-11-25',
        createdAt: '2024-11-01',
        updatedAt: '2024-11-01',
        estimatedHours: 6,
        actualHours: 0,
        subtasks: [],
        comments: [],
        timeLogs: [],
        attachments: [],
        storyPoints: 5
      }
    ];

    this.tasksSubject.next(demoTasks);
  }

  // Public Methods
  getTasks(): Observable<Task[]> {
    return this.tasks$;
  }

  getTask(id: string): Observable<Task | undefined> {
    return this.tasks$.pipe(
      map(tasks => tasks.find(t => t.id === id))
    );
  }

  getTasksByProject(projectId: string): Observable<Task[]> {
    return this.tasks$.pipe(
      map(tasks => tasks.filter(t => t.projectId === projectId))
    );
  }

  // YENİ: Basit görev ekleme metodu
  addTask(taskData: Omit<Task, 'id' | 'createdAt' | 'updatedAt' | 'reporter' | 'actualHours' | 'subtasks' | 'comments' | 'timeLogs' | 'attachments'>): void {
    const currentUser = this.authService.getCurrentUser();
    
    if (!currentUser) {
      throw new Error('Kullanıcı girişi gerekli');
    }

    const newTask: Task = {
      ...taskData,
      id: this.generateId(),
      reporter: {
        id: currentUser.id,
        name: `${currentUser.firstName} ${currentUser.lastName}`,
        avatar: 'https://ui-avatars.com/api/?name=User&background=667eea&color=fff',
        email: currentUser.email
      },
      actualHours: 0,
      subtasks: [],
      comments: [],
      timeLogs: [],
      attachments: [],
      createdAt: new Date().toISOString().split('T')[0],
      updatedAt: new Date().toISOString().split('T')[0]
    };

    const currentTasks = this.tasksSubject.value;
    const updatedTasks = [...currentTasks, newTask];
    this.tasksSubject.next(updatedTasks);
  }

  // GELECEK: Gelişmiş görev oluşturma metodu
  createTask(data: CreateTaskData): Observable<Task> {
    const currentUser = this.authService.getCurrentUser();
    
    if (!currentUser) {
      throw new Error('Kullanıcı girişi gerekli');
    }

    // Projeyi al
    const availableProjects = this.getAvailableProjects();
    const selectedProject = availableProjects.find(p => p.id === data.projectId);
    
    // Assignee'yi al
    const availableAssignees = this.getAvailableAssignees();
    const selectedAssignee = data.assigneeId ? availableAssignees.find(a => a.id === data.assigneeId) : undefined;

    const newTask: Task = {
      id: this.generateId(),
      title: data.title,
      description: data.description,
      status: 'todo',
      priority: data.priority,
      type: data.type,
      projectId: data.projectId,
      projectName: selectedProject?.name || 'Bilinmeyen Proje',
      assignee: selectedAssignee,
      reporter: {
        id: currentUser.id,
        name: `${currentUser.firstName} ${currentUser.lastName}`,
        avatar: 'https://ui-avatars.com/api/?name=User&background=667eea&color=fff',
        email: currentUser.email
      },
      labels: data.labels || [],
      dueDate: data.dueDate,
      estimatedHours: data.estimatedHours,
      storyPoints: data.storyPoints,
      actualHours: 0,
      subtasks: [],
      comments: [],
      timeLogs: [],
      attachments: [],
      createdAt: new Date().toISOString().split('T')[0],
      updatedAt: new Date().toISOString().split('T')[0]
    };

    const currentTasks = this.tasksSubject.value;
    const updatedTasks = [...currentTasks, newTask];
    this.tasksSubject.next(updatedTasks);

    return new BehaviorSubject(newTask).asObservable();
  }

  updateTask(id: string, updates: Partial<Task>): void {
    const currentTasks = this.tasksSubject.value;
    const taskIndex = currentTasks.findIndex(t => t.id === id);
    
    if (taskIndex !== -1) {
      const updatedTask = {
        ...currentTasks[taskIndex],
        ...updates,
        updatedAt: new Date().toISOString().split('T')[0]
      };
      
      const updatedTasks = [...currentTasks];
      updatedTasks[taskIndex] = updatedTask;
      this.tasksSubject.next(updatedTasks);
    }
  }

  deleteTask(id: string): void {
    const currentTasks = this.tasksSubject.value;
    const filteredTasks = currentTasks.filter(t => t.id !== id);
    this.tasksSubject.next(filteredTasks);
  }

  // Utility methods
  getAvailableProjects() {
    // ProjectService'den projeler alınabilir, şimdilik demo data
    return [
      { id: '1', name: 'E-Ticaret Platformu' },
      { id: '2', name: 'Mobil Bankacılık Uygulaması' },
      { id: '3', name: 'CRM Sistemi' },
      { id: '4', name: 'Kurumsal Web Sitesi' },
      { id: '5', name: 'API Gateway Projesi' }
    ];
  }

  getAvailableAssignees(): TaskAssignee[] {
    return [
      {
        id: '1',
        name: 'Ahmet Yılmaz',
        avatar: 'https://ui-avatars.com/api/?name=Ahmet+Yilmaz&background=667eea&color=fff',
        email: 'ahmet@projehub.com'
      },
      {
        id: '2',
        name: 'Ayşe Demir',
        avatar: 'https://ui-avatars.com/api/?name=Ayse+Demir&background=764ba2&color=fff',
        email: 'ayse@projehub.com'
      },
      {
        id: '3',
        name: 'Mehmet Kaya',
        avatar: 'https://ui-avatars.com/api/?name=Mehmet+Kaya&background=2ecc71&color=fff',
        email: 'mehmet@projehub.com'
      },
      {
        id: '4',
        name: 'Fatma Öz',
        avatar: 'https://ui-avatars.com/api/?name=Fatma+Oz&background=e74c3c&color=fff',
        email: 'fatma@projehub.com'
      },
      {
        id: '5',
        name: 'Can Arslan',
        avatar: 'https://ui-avatars.com/api/?name=Can+Arslan&background=f56565&color=fff',
        email: 'can@projehub.com'
      }
    ];
  }

  getStatusOptions() {
    return [
      { value: 'backlog', label: 'Backlog', color: '#6c757d', icon: '📝' },
      { value: 'todo', label: 'Yapılacak', color: '#fd7e14', icon: '📋' },
      { value: 'in-progress', label: 'Devam Ediyor', color: '#0d6efd', icon: '🔄' },
      { value: 'review', label: 'İnceleme', color: '#6f42c1', icon: '👁️' },
      { value: 'completed', label: 'Tamamlandı', color: '#198754', icon: '✅' },
      { value: 'cancelled', label: 'İptal Edildi', color: '#dc3545', icon: '❌' }
    ];
  }

  getPriorityOptions() {
    return [
      { value: 'urgent', label: 'Acil', color: '#dc3545', icon: '🔥' },
      { value: 'high', label: 'Yüksek', color: '#fd7e14', icon: '⬆️' },
      { value: 'medium', label: 'Orta', color: '#ffc107', icon: '➡️' },
      { value: 'low', label: 'Düşük', color: '#20c997', icon: '⬇️' }
    ];
  }

  getTypeOptions() {
    return [
      { value: 'bug', label: 'Bug', color: '#dc3545', icon: '🐛' },
      { value: 'feature', label: 'Özellik', color: '#0d6efd', icon: '✨' },
      { value: 'improvement', label: 'İyileştirme', color: '#6f42c1', icon: '🔧' },
      { value: 'task', label: 'Görev', color: '#198754', icon: '📋' },
      { value: 'epic', label: 'Epic', color: '#fd7e14', icon: '🎯' }
    ];
  }

  private generateId(): string {
    return Date.now().toString() + Math.random().toString(36).substr(2, 9);
  }
}