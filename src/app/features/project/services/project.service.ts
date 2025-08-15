// src/app/features/projects/services/project.service.ts
import { Injectable } from '@angular/core';
import { Observable, BehaviorSubject } from 'rxjs';
import { map } from 'rxjs/operators';
import { AuthService } from '../../../core/services/auth.service';

export interface ProjectMember {
  id: string;
  name: string;
  avatar: string;
  role: string;
  email?: string;
  joinedAt?: string;
}

export interface Project {
  id: string;
  name: string;
  description: string;
  status: 'planning' | 'active' | 'completed' | 'on-hold' | 'cancelled';
  priority: 'high' | 'medium' | 'low';
  progress: number;
  startDate: string;
  dueDate: string;
  budget: number;
  spent: number;
  client: string;
  manager: ProjectMember;
  members: ProjectMember[];
  tasksTotal: number;
  tasksCompleted: number;
  tags: string[];
  createdAt: string;
  updatedAt: string;
  createdBy: string;
  isAdminProject?: boolean;
  visibility?: 'private' | 'team' | 'public';
}

export interface CreateProjectData {
  name: string;
  description: string;
  priority: Project['priority'];
  startDate: string;
  dueDate: string;
  budget?: number;
  client?: string;
  managerId?: string;
  memberIds?: string[];
  tags?: string[];
  visibility?: 'private' | 'team' | 'public';
}

@Injectable({
  providedIn: 'root'
})
export class ProjectService {
  private projectsSubject = new BehaviorSubject<Project[]>([]);
  public projects$ = this.projectsSubject.asObservable();

  constructor(private authService: AuthService) {
    this.loadProjects();
  }

  private loadProjects(): void {
    // Browser localStorage yerine in-memory storage kullan
    if (this.projectsSubject.value.length === 0) {
      this.createDemoProjects();
    }
  }

  private createDemoProjects(): void {
    const currentUser = this.authService.getCurrentUser();
    
    if (!currentUser) {
      this.projectsSubject.next([]);
      return;
    }

    const adminMember: ProjectMember = {
      id: 'admin',
      name: 'Sistem Yöneticisi',
      avatar: 'https://ui-avatars.com/api/?name=Admin&background=2c3e50&color=fff',
      role: 'Sistem Yöneticisi',
      email: 'admin@system.com'
    };

    // Sadece admin tarafından oluşturulan projeler
    const adminProjects: Project[] = [
      {
        id: 'admin-1',
        name: 'Sistem Altyapı Güncelleme',
        description: 'Tüm sistem altyapısının güncellenmesi ve optimize edilmesi projesi. Güvenlik yamalarının uygulanması ve performans iyileştirmeleri.',
        status: 'active',
        priority: 'high',
        progress: 60,
        startDate: '2024-11-01',
        dueDate: '2024-12-31',
        budget: 250000,
        spent: 120000,
        client: 'İç Proje',
        manager: adminMember,
        members: [],
        tasksTotal: 35,
        tasksCompleted: 21,
        tags: ['Infrastructure', 'Security', 'Performance'],
        createdAt: '2024-11-01',
        updatedAt: '2024-11-15',
        createdBy: 'admin',
        isAdminProject: true,
        visibility: 'public'
      },
      {
        id: 'admin-2',
        name: 'Veri Tabanı Optimizasyonu',
        description: 'Ana veri tabanının optimizasyonu ve yedekleme sistemlerinin iyileştirilmesi projesi.',
        status: 'active',
        priority: 'high',
        progress: 80,
        startDate: '2024-10-15',
        dueDate: '2024-11-30',
        budget: 150000,
        spent: 105000,
        client: 'İç Proje',
        manager: adminMember,
        members: [],
        tasksTotal: 20,
        tasksCompleted: 16,
        tags: ['Database', 'Optimization', 'Backup'],
        createdAt: '2024-10-15',
        updatedAt: '2024-11-14',
        createdBy: 'admin',
        isAdminProject: true,
        visibility: 'public'
      },
      {
        id: 'admin-3',
        name: 'Güvenlik Denetimi',
        description: 'Sistem güvenlik denetimi ve penetrasyon testlerinin yapılması projesi.',
        status: 'planning',
        priority: 'medium',
        progress: 25,
        startDate: '2024-12-01',
        dueDate: '2025-01-31',
        budget: 100000,
        spent: 15000,
        client: 'İç Proje',
        manager: adminMember,
        members: [],
        tasksTotal: 15,
        tasksCompleted: 4,
        tags: ['Security', 'Audit', 'Penetration Test'],
        createdAt: '2024-11-20',
        updatedAt: '2024-11-20',
        createdBy: 'admin',
        isAdminProject: true,
        visibility: 'public'
      },
      {
        id: 'admin-4',
        name: 'Kullanıcı Deneyimi İyileştirme',
        description: 'Tüm sistem arayüzlerinin kullanıcı deneyimi açısından iyileştirilmesi projesi.',
        status: 'completed',
        priority: 'medium',
        progress: 100,
        startDate: '2024-08-01',
        dueDate: '2024-10-31',
        budget: 80000,
        spent: 78000,
        client: 'İç Proje',
        manager: adminMember,
        members: [],
        tasksTotal: 25,
        tasksCompleted: 25,
        tags: ['UX', 'UI', 'User Experience'],
        createdAt: '2024-08-01',
        updatedAt: '2024-10-31',
        createdBy: 'admin',
        isAdminProject: true,
        visibility: 'public'
      }
    ];

    this.projectsSubject.next(adminProjects);
  }

  // Public Methods
  getProjects(): Observable<Project[]> {
    return this.projects$;
  }

  getProject(id: string): Observable<Project | undefined> {
    return this.projects$.pipe(
      map(projects => projects.find(p => p.id === id))
    );
  }

  // YENİ: Basit proje ekleme metodu - project-create component için
  addProject(projectData: Omit<Project, 'id' | 'createdAt' | 'updatedAt' | 'createdBy'>): void {
    const adminMember = this.getAvailableMembers()[0];

    const newProject: Project = {
      ...projectData,
      id: this.generateId(),
      createdAt: new Date().toISOString().split('T')[0],
      updatedAt: new Date().toISOString().split('T')[0],
      createdBy: 'admin',
      manager: adminMember,
      isAdminProject: true,
      visibility: 'public'
    };

    const currentProjects = this.projectsSubject.value;
    const updatedProjects = [...currentProjects, newProject];
    this.projectsSubject.next(updatedProjects);
  }

  // GELECEK: Gelişmiş proje oluşturma metodu
  createProject(data: CreateProjectData): Observable<Project> {
    const adminMember = this.getAvailableMembers()[0];

    const newProject: Project = {
      id: this.generateId(),
      name: data.name,
      description: data.description,
      status: 'planning',
      priority: data.priority,
      progress: 0,
      startDate: data.startDate,
      dueDate: data.dueDate,
      budget: data.budget || 0,
      spent: 0,
      client: data.client || '',
      manager: adminMember,
      members: [],
      tasksTotal: 0,
      tasksCompleted: 0,
      tags: data.tags || [],
      createdAt: new Date().toISOString().split('T')[0],
      updatedAt: new Date().toISOString().split('T')[0],
      createdBy: 'admin',
      isAdminProject: true,
      visibility: data.visibility || 'public'
    };

    const currentProjects = this.projectsSubject.value;
    const updatedProjects = [...currentProjects, newProject];
    this.projectsSubject.next(updatedProjects);

    return new BehaviorSubject(newProject).asObservable();
  }

  updateProject(id: string, updates: Partial<Project>): void {
    const currentProjects = this.projectsSubject.value;
    const projectIndex = currentProjects.findIndex(p => p.id === id);
    
    if (projectIndex !== -1) {
      const updatedProject = {
        ...currentProjects[projectIndex],
        ...updates,
        updatedAt: new Date().toISOString().split('T')[0]
      };
      
      const updatedProjects = [...currentProjects];
      updatedProjects[projectIndex] = updatedProject;
      this.projectsSubject.next(updatedProjects);
    }
  }

  deleteProject(id: string): void {
    const currentProjects = this.projectsSubject.value;
    const filteredProjects = currentProjects.filter(p => p.id !== id);
    this.projectsSubject.next(filteredProjects);
  }

  // Utility methods
  getAvailableMembers(): ProjectMember[] {
    // Sadece admin member döndür
    return [
      {
        id: 'admin',
        name: 'Sistem Yöneticisi',
        avatar: 'https://ui-avatars.com/api/?name=Admin&background=2c3e50&color=fff',
        role: 'Sistem Yöneticisi',
        email: 'admin@system.com'
      }
    ];
  }

  getStatusLabel(status: string): string {
    const statusLabels = {
      planning: 'Planlanıyor',
      active: 'Aktif',
      completed: 'Tamamlandı',
      'on-hold': 'Beklemede',
      cancelled: 'İptal Edildi'
    };
    return statusLabels[status as keyof typeof statusLabels] || status;
  }

  getStatusColor(status: string): string {
    const statusColors = {
      planning: '#ed8936',
      active: '#48bb78',
      completed: '#4299e1',
      'on-hold': '#ecc94b',
      cancelled: '#e53e3e'
    };
    return statusColors[status as keyof typeof statusColors] || '#718096';
  }

  getPriorityLabel(priority: string): string {
    const priorityLabels = {
      high: 'Yüksek',
      medium: 'Orta',
      low: 'Düşük'
    };
    return priorityLabels[priority as keyof typeof priorityLabels] || priority;
  }

  getPriorityColor(priority: string): string {
    const priorityColors = {
      high: '#e53e3e',
      medium: '#ed8936',
      low: '#48bb78'
    };
    return priorityColors[priority as keyof typeof priorityColors] || '#718096';
  }

  formatCurrency(amount: number): string {
    return new Intl.NumberFormat('tr-TR', {
      style: 'currency',
      currency: 'TRY'
    }).format(amount);
  }

  private generateId(): string {
    return Date.now().toString() + Math.random().toString(36).substr(2, 9);
  }
}