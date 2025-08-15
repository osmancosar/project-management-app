// src/app/features/projects/components/project-detail/project-detail.component.ts
import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { AuthService, User } from '../../../../core/services/auth.service';

interface ProjectTask {
  id: string;
  title: string;
  description: string;
  status: 'todo' | 'in-progress' | 'review' | 'completed';
  priority: 'high' | 'medium' | 'low';
  assignee: {
    id: string;
    name: string;
    avatar: string;
  };
  dueDate: string;
  createdAt: string;
  tags: string[];
  subtasks?: ProjectTask[];
  timeSpent: number; // dakika cinsinden
  estimatedTime: number; // dakika cinsinden
}

interface ProjectMember {
  id: string;
  name: string;
  email: string;
  role: string;
  avatar: string;
  joinDate: string;
  tasksAssigned: number;
  tasksCompleted: number;
}

interface Project {
  id: string;
  name: string;
  description: string;
  status: 'planning' | 'active' | 'completed' | 'on-hold';
  priority: 'high' | 'medium' | 'low';
  progress: number;
  startDate: string;
  dueDate: string;
  budget: number;
  spent: number;
  client: string;
  manager: ProjectMember;
  members: ProjectMember[];
  tasks: ProjectTask[];
  tags: string[];
  files: Array<{
    id: string;
    name: string;
    type: string;
    size: number;
    uploadedBy: string;
    uploadedAt: string;
  }>;
}

@Component({
  selector: 'app-project-detail',
  standalone: true,
  imports: [CommonModule], // CommonModule NgFor, NgIf ve diğer yaygın direktifleri içerir
  templateUrl: './project-detail.component.html',
  styleUrls: ['./project-detail.component.scss'] // styleUrl yerine styleUrls kullanın
})
export class ProjectDetailComponent implements OnInit {
  project: Project | null = null;
  currentUser: User | null = null;
  activeTab: string = 'overview';
  isLoading = false;

  // Computed values - Template'te kullanmak için
  completedTasksCount = 0;
  totalTimeSpent = 0;
  totalEstimatedTime = 0;
  daysLeft = 0;

  // Kanban columns
  kanbanColumns = [
    { id: 'todo', title: 'Yapılacaklar', color: '#ed8936' },
    { id: 'in-progress', title: 'Devam Ediyor', color: '#4299e1' },
    { id: 'review', title: 'İnceleme', color: '#9f7aea' },
    { id: 'completed', title: 'Tamamlandı', color: '#48bb78' }
  ];

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private authService: AuthService
  ) {}

  ngOnInit(): void {
    this.currentUser = this.authService.getCurrentUser();
    this.loadProjectData();
  }

  private loadProjectData(): void {
    // Gerçek uygulamada route parametresinden ID alınır
    const projectId = this.route.snapshot.params['id'] || '1';
    
    // Demo data - gerçek uygulamada API'den gelecek
    this.project = {
      id: projectId,
      name: 'E-Ticaret Platformu',
      description: 'Modern, responsive ve kullanıcı dostu e-ticaret platformu geliştirme projesi. React, Node.js ve MongoDB teknolojileri kullanılarak geliştirilmekte.',
      status: 'active',
      priority: 'high',
      progress: 75,
      startDate: '2024-09-15',
      dueDate: '2024-12-15',
      budget: 150000,
      spent: 89500,
      client: 'TechShop Ltd.',
      manager: {
        id: '1',
        name: 'Ahmet Yılmaz',
        email: 'ahmet@projehub.com',
        role: 'Proje Lideri',
        avatar: 'https://ui-avatars.com/api/?name=Ahmet+Yilmaz&background=667eea&color=fff',
        joinDate: '2024-09-15',
        tasksAssigned: 12,
        tasksCompleted: 8
      },
      members: [
        {
          id: '2',
          name: 'Ayşe Demir',
          email: 'ayse@projehub.com',
          role: 'Frontend Developer',
          avatar: 'https://ui-avatars.com/api/?name=Ayse+Demir&background=764ba2&color=fff',
          joinDate: '2024-09-20',
          tasksAssigned: 8,
          tasksCompleted: 6
        },
        {
          id: '3',
          name: 'Mehmet Kaya',
          email: 'mehmet@projehub.com',
          role: 'Backend Developer',
          avatar: 'https://ui-avatars.com/api/?name=Mehmet+Kaya&background=2ecc71&color=fff',
          joinDate: '2024-09-18',
          tasksAssigned: 10,
          tasksCompleted: 7
        },
        {
          id: '4',
          name: 'Fatma Öz',
          email: 'fatma@projehub.com',
          role: 'UI/UX Designer',
          avatar: 'https://ui-avatars.com/api/?name=Fatma+Oz&background=e74c3c&color=fff',
          joinDate: '2024-09-22',
          tasksAssigned: 6,
          tasksCompleted: 4
        }
      ],
      tasks: [
        {
          id: '1',
          title: 'Kullanıcı giriş sistemi',
          description: 'JWT tabanlı authentication sistemi geliştirme',
          status: 'completed',
          priority: 'high',
          assignee: {
            id: '3',
            name: 'Mehmet Kaya',
            avatar: 'https://ui-avatars.com/api/?name=Mehmet+Kaya&background=2ecc71&color=fff'
          },
          dueDate: '2024-10-15',
          createdAt: '2024-09-20',
          tags: ['Backend', 'Security'],
          timeSpent: 480,
          estimatedTime: 600
        },
        {
          id: '2',
          title: 'Ürün katalog sayfası',
          description: 'Responsive ürün listesi ve filtreleme özellikleri',
          status: 'in-progress',
          priority: 'high',
          assignee: {
            id: '2',
            name: 'Ayşe Demir',
            avatar: 'https://ui-avatars.com/api/?name=Ayse+Demir&background=764ba2&color=fff'
          },
          dueDate: '2024-11-10',
          createdAt: '2024-10-01',
          tags: ['Frontend', 'UI'],
          timeSpent: 240,
          estimatedTime: 720
        },
        {
          id: '3',
          title: 'Ödeme sistemi entegrasyonu',
          description: 'Stripe ve PayPal entegrasyonu',
          status: 'review',
          priority: 'high',
          assignee: {
            id: '3',
            name: 'Mehmet Kaya',
            avatar: 'https://ui-avatars.com/api/?name=Mehmet+Kaya&background=2ecc71&color=fff'
          },
          dueDate: '2024-11-20',
          createdAt: '2024-10-05',
          tags: ['Backend', 'Payment'],
          timeSpent: 360,
          estimatedTime: 480
        },
        {
          id: '4',
          title: 'Mobil responsive optimizasyon',
          description: 'Tüm sayfaların mobil uyumluluğunun sağlanması',
          status: 'todo',
          priority: 'medium',
          assignee: {
            id: '2',
            name: 'Ayşe Demir',
            avatar: 'https://ui-avatars.com/api/?name=Ayse+Demir&background=764ba2&color=fff'
          },
          dueDate: '2024-11-25',
          createdAt: '2024-10-10',
          tags: ['Frontend', 'Mobile'],
          timeSpent: 0,
          estimatedTime: 300
        },
        {
          id: '5',
          title: 'Admin panel tasarımı',
          description: 'Yönetici paneli UI/UX tasarımı',
          status: 'in-progress',
          priority: 'medium',
          assignee: {
            id: '4',
            name: 'Fatma Öz',
            avatar: 'https://ui-avatars.com/api/?name=Fatma+Oz&background=e74c3c&color=fff'
          },
          dueDate: '2024-11-15',
          createdAt: '2024-10-08',
          tags: ['Design', 'Admin'],
          timeSpent: 120,
          estimatedTime: 240
        }
      ],
      tags: ['E-Commerce', 'React', 'Node.js', 'MongoDB'],
      files: [
        {
          id: '1',
          name: 'Proje_Dokümantasyonu.pdf',
          type: 'pdf',
          size: 2400000,
          uploadedBy: 'Ahmet Yılmaz',
          uploadedAt: '2024-09-20'
        },
        {
          id: '2',
          name: 'UI_Mockups.fig',
          type: 'figma',
          size: 15600000,
          uploadedBy: 'Fatma Öz',
          uploadedAt: '2024-10-01'
        }
      ]
    };

    // Computed values'ları hesapla
    this.calculateStats();
  }

  private calculateStats(): void {
    if (this.project) {
      this.completedTasksCount = this.project.tasks.filter(t => t.status === 'completed').length;
      this.totalTimeSpent = this.project.tasks.reduce((sum, task) => sum + task.timeSpent, 0);
      this.totalEstimatedTime = this.project.tasks.reduce((sum, task) => sum + task.estimatedTime, 0);
      this.daysLeft = Math.ceil((new Date(this.project.dueDate).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24));
    }
  }

  setActiveTab(tab: string): void {
    this.activeTab = tab;
  }

  goBack(): void {
    this.router.navigate(['/dashboard']);
  }

  getStatusText(status: string): string {
    const statusTexts: Record<string, string> = {
      'planning': 'Planlanıyor',
      'active': 'Aktif',
      'completed': 'Tamamlandı',
      'on-hold': 'Beklemede',
      'todo': 'Yapılacak',
      'in-progress': 'Devam Ediyor',
      'review': 'İnceleme',
    };
    return statusTexts[status] || status;
  }

  getPriorityText(priority: string): string {
    const priorityTexts: Record<string, string> = {
      'high': 'Yüksek',
      'medium': 'Orta',
      'low': 'Düşük'
    };
    return priorityTexts[priority] || priority;
  }

  formatCurrency(amount: number): string {
    return new Intl.NumberFormat('tr-TR', {
      style: 'currency',
      currency: 'TRY'
    }).format(amount);
  }

  formatFileSize(bytes: number): string {
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    if (bytes === 0) return '0 Bytes';
    const i = Math.floor(Math.log(bytes) / Math.log(1024));
    return Math.round(bytes / Math.pow(1024, i) * 100) / 100 + ' ' + sizes[i];
  }

  formatTime(minutes: number): string {
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    return hours > 0 ? `${hours}s ${mins}dk` : `${mins}dk`;
  }

  getTasksByStatus(status: string): ProjectTask[] {
    return this.project?.tasks.filter(task => task.status === status) || [];
  }

  onTaskClick(task: ProjectTask): void {
    console.log('Görev tıklandı:', task);
    // TODO: Görev detay modalı veya sayfası açılacak
  }

  onMemberClick(member: ProjectMember): void {
    console.log('Üye tıklandı:', member);
    // TODO: Üye profili modalı veya sayfası açılacak
  }

  onFileClick(file: any): void {
    console.log('Dosya tıklandı:', file);
    // TODO: Dosya indirme işlemi yapılacak
  }

  addTask(): void {
    console.log('Yeni görev ekle tıklandı');
    // TODO: Yeni görev ekleme modalı açılacak
  }

  editProject(): void {
    console.log('Proje düzenle tıklandı');
    // TODO: Proje düzenleme modalı veya sayfası açılacak
  }
}