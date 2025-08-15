// src/app/features/dashboard/components/dashboard/dashboard.component.ts
import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { AuthService, User } from '../../../../core/services/auth.service';

interface Project {
  id: string;
  name: string;
  description: string;
  status: 'active' | 'completed' | 'on-hold';
  progress: number;
  tasksTotal: number;
  tasksCompleted: number;
  teamMembers: number;
  dueDate: string;
  priority: 'high' | 'medium' | 'low';
}

interface Task {
  id: string;
  title: string;
  project: string;
  status: 'todo' | 'in-progress' | 'completed';
  assignee: string;
  dueDate: string;
  priority: 'high' | 'medium' | 'low';
}

interface DashboardStats {
  totalProjects: number;
  activeProjects: number;
  completedTasks: number;
  pendingTasks: number;
  teamMembers: number;
  overdueItems: number;
}

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.scss'
})
export class DashboardComponent implements OnInit {
  currentUser: User | null = null;
  stats: DashboardStats = {
    totalProjects: 0,
    activeProjects: 0,
    completedTasks: 0,
    pendingTasks: 0,
    teamMembers: 0,
    overdueItems: 0
  };

  recentProjects: Project[] = [];
  recentTasks: Task[] = [];
  currentTime: string = '';
  unreadNotifications: number = 5; // Bildirim sayısı

  constructor(
    private authService: AuthService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.currentUser = this.authService.getCurrentUser();
    this.loadDashboardData();
    this.updateCurrentTime();
    
    // Zamanı her dakika güncelle
    setInterval(() => {
      this.updateCurrentTime();
    }, 60000);

    console.log('📊 Dashboard yüklendi!', this.currentUser);
  }

  private loadDashboardData(): void {
    // Demo veriler - gerçek uygulamada API'den gelecek
    this.stats = {
      totalProjects: 8,
      activeProjects: 5,
      completedTasks: 47,
      pendingTasks: 23,
      teamMembers: 12,
      overdueItems: 3
    };

    this.recentProjects = [
      {
        id: '1',
        name: 'E-Ticaret Platformu',
        description: 'Modern e-ticaret sitesi geliştirme projesi',
        status: 'active',
        progress: 75,
        tasksTotal: 24,
        tasksCompleted: 18,
        teamMembers: 6,
        dueDate: '2024-12-15',
        priority: 'high'
      },
      {
        id: '2',
        name: 'Mobil Uygulama',
        description: 'Cross-platform mobil uygulama',
        status: 'active',
        progress: 45,
        tasksTotal: 32,
        tasksCompleted: 14,
        teamMembers: 4,
        dueDate: '2024-11-30',
        priority: 'medium'
      },
      {
        id: '3',
        name: 'CRM Sistemi',
        description: 'Müşteri ilişkileri yönetim sistemi',
        status: 'completed',
        progress: 100,
        tasksTotal: 28,
        tasksCompleted: 28,
        teamMembers: 5,
        dueDate: '2024-10-20',
        priority: 'low'
      }
    ];

    this.recentTasks = [
      {
        id: '1',
        title: 'API entegrasyonu tamamla',
        project: 'E-Ticaret Platformu',
        status: 'in-progress',
        assignee: 'Ahmet Yılmaz',
        dueDate: '2024-11-15',
        priority: 'high'
      },
      {
        id: '2',
        title: 'Kullanıcı arayüzü tasarımı',
        project: 'Mobil Uygulama',
        status: 'todo',
        assignee: 'Ayşe Demir',
        dueDate: '2024-11-18',
        priority: 'medium'
      },
      {
        id: '3',
        title: 'Veritabanı optimizasyonu',
        project: 'CRM Sistemi',
        status: 'completed',
        assignee: 'Mehmet Kaya',
        dueDate: '2024-11-10',
        priority: 'low'
      },
      {
        id: '4',
        title: 'Test senaryoları yazımı',
        project: 'E-Ticaret Platformu',
        status: 'todo',
        assignee: 'Fatma Öz',
        dueDate: '2024-11-20',
        priority: 'medium'
      }
    ];
  }

  private updateCurrentTime(): void {
    const now = new Date();
    this.currentTime = now.toLocaleString('tr-TR', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  }

  getRoleDisplayName(): string {
    if (!this.currentUser) return '';
    
    const roleNames: { [key: string]: string } = {
      'ADMIN': 'Yönetici',
      'PROJECT_LEAD': 'Proje Lideri', 
      'DEVELOPER': 'Geliştirici',
      'VIEWER': 'Görüntüleyici'
    };
    
    return roleNames[this.currentUser.role] || this.currentUser.role;
  }

  getGreeting(): string {
    const hour = new Date().getHours();
    if (hour < 12) return 'Günaydın';
    if (hour < 18) return 'İyi öğleden sonralar';
    return 'İyi akşamlar';
  }

  getProjectStatusText(status: string): string {
    const statusTexts = {
      'active': 'Aktif',
      'completed': 'Tamamlandı',
      'on-hold': 'Beklemede'
    };
    return statusTexts[status as keyof typeof statusTexts] || status;
  }

  getTaskStatusText(status: string): string {
    const statusTexts = {
      'todo': 'Yapılacak',
      'in-progress': 'Devam Ediyor',
      'completed': 'Tamamlandı'
    };
    return statusTexts[status as keyof typeof statusTexts] || status;
  }

  getPriorityText(priority: string): string {
    const priorityTexts = {
      'high': 'Yüksek',
      'medium': 'Orta',
      'low': 'Düşük'
    };
    return priorityTexts[priority as keyof typeof priorityTexts] || priority;
  }

  logout(): void {
    this.authService.logout();
    this.router.navigate(['/auth/login']);
  }

  navigateToProjects(): void {
    this.router.navigate(['/projects']);
  }

  navigateToTasks(): void {
    this.router.navigate(['/tasks']);
  }

  navigateToUsers(): void {
    this.router.navigate(['/users']);
  }

  navigateToSettings(): void {
    alert('Ayarlar modülü geliştirilme aşamasında...');
  }

  navigateToReports(): void {
    this.router.navigate(['/reports']);
  }

  navigateToNotifications(): void {
    this.router.navigate(['/notifications']);
  }

  viewProject(projectId: string): void {
    this.router.navigate(['/projects', projectId]);
  }

  viewTask(taskId: string): void {
    alert(`Görev detayı: ${taskId} - Henüz geliştirilmedi`);
  }

  // Hızlı aksiyonlar için yardımcı metodlar
  getQuickActionStats() {
    return {
      newProjects: '+',
      pendingTasks: this.stats.pendingTasks,
      teamMembers: this.stats.teamMembers,
      reports: '📈',
      settings: '⚙️',
      notifications: this.unreadNotifications
    };
  }

  // Badge renklerini dinamik olarak değiştirmek için
  getActionBadgeClass(type: string): string {
    const classes = {
      'primary': 'bg-primary',
      'success': 'bg-success', 
      'info': 'bg-info',
      'warning': 'bg-warning',
      'danger': 'bg-danger',
      'secondary': 'bg-secondary'
    };
    return classes[type as keyof typeof classes] || 'bg-primary';
  }
}