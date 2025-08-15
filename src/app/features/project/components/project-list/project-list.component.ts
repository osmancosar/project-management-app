// src/app/features/projects/components/project-list/project-list.component.ts
import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../../../core/services/auth.service';
import type { User } from '../../../../core/services/auth.service';

interface ProjectMember {
  id: string;
  name: string;
  avatar: string;
  role: string;
}

interface Project {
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
}

interface ProjectStats {
  totalProjects: number;
  activeProjects: number;
  completedProjects: number;
  onHoldProjects: number;
  totalBudget: number;
  spentBudget: number;
  averageProgress: number;
  overdueProjects: number;
}

interface FilterOptions {
  search: string;
  status: string;
  priority: string;
  manager: string;
  client: string;
  sortBy: 'name' | 'startDate' | 'dueDate' | 'progress' | 'budget';
  sortOrder: 'asc' | 'desc';
  itemsPerPage: number;
  currentPage: number;
}

@Component({
  selector: 'app-project-list',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './project-list.component.html',
  styleUrls: ['./project-list.component.scss']
})
export class ProjectListComponent implements OnInit {
  projects: Project[] = [];
  filteredProjects: Project[] = [];
  selectedProjects: Set<string> = new Set();
  currentUser: User | null = null;
  
  stats: ProjectStats = {
    totalProjects: 0,
    activeProjects: 0,
    completedProjects: 0,
    onHoldProjects: 0,
    totalBudget: 0,
    spentBudget: 0,
    averageProgress: 0,
    overdueProjects: 0
  };

  filters: FilterOptions = {
    search: '',
    status: '',
    priority: '',
    manager: '',
    client: '',
    sortBy: 'name',
    sortOrder: 'asc',
    itemsPerPage: 12,
    currentPage: 1
  };

  // UI State
  isLoading = false;
  viewMode: 'grid' | 'table' = 'grid';
  showBulkActions = false;
  showDeleteConfirm = false;
  projectToDelete: Project | null = null;

  // Options
  statusOptions = [
    { value: 'planning', label: 'Planlanıyor', color: '#ed8936' },
    { value: 'active', label: 'Aktif', color: '#48bb78' },
    { value: 'completed', label: 'Tamamlandı', color: '#4299e1' },
    { value: 'on-hold', label: 'Beklemede', color: '#ecc94b' },
    { value: 'cancelled', label: 'İptal Edildi', color: '#e53e3e' }
  ];

  priorityOptions = [
    { value: 'high', label: 'Yüksek', color: '#e53e3e' },
    { value: 'medium', label: 'Orta', color: '#ed8936' },
    { value: 'low', label: 'Düşük', color: '#48bb78' }
  ];

  constructor(
    private router: Router,
    private authService: AuthService
  ) {}

  ngOnInit(): void {
    this.currentUser = this.authService.getCurrentUser();
    this.loadProjects();
    this.calculateStats();
  }

  private loadProjects(): void {
    this.isLoading = true;

    // Demo data - gerçek uygulamada API'den gelecek
    setTimeout(() => {
      this.projects = [
        {
          id: '1',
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
            avatar: 'https://ui-avatars.com/api/?name=Ahmet+Yilmaz&background=667eea&color=fff',
            role: 'Proje Lideri'
          },
          members: [
            {
              id: '2',
              name: 'Ayşe Demir',
              avatar: 'https://ui-avatars.com/api/?name=Ayse+Demir&background=764ba2&color=fff',
              role: 'Frontend Developer'
            },
            {
              id: '3',
              name: 'Mehmet Kaya',
              avatar: 'https://ui-avatars.com/api/?name=Mehmet+Kaya&background=2ecc71&color=fff',
              role: 'Backend Developer'
            }
          ],
          tasksTotal: 24,
          tasksCompleted: 18,
          tags: ['E-Commerce', 'React', 'Node.js'],
          createdAt: '2024-09-15',
          updatedAt: '2024-11-08'
        },
        {
          id: '2',
          name: 'Mobil Bankacılık Uygulaması',
          description: 'iOS ve Android platformları için güvenli mobil bankacılık uygulaması.',
          status: 'active',
          priority: 'high',
          progress: 45,
          startDate: '2024-10-01',
          dueDate: '2025-02-28',
          budget: 200000,
          spent: 65000,
          client: 'ABC Bank',
          manager: {
            id: '4',
            name: 'Fatma Öz',
            avatar: 'https://ui-avatars.com/api/?name=Fatma+Oz&background=e74c3c&color=fff',
            role: 'Proje Lideri'
          },
          members: [
            {
              id: '5',
              name: 'Can Arslan',
              avatar: 'https://ui-avatars.com/api/?name=Can+Arslan&background=f56565&color=fff',
              role: 'Mobile Developer'
            }
          ],
          tasksTotal: 32,
          tasksCompleted: 14,
          tags: ['Mobile', 'Banking', 'Security'],
          createdAt: '2024-10-01',
          updatedAt: '2024-11-07'
        },
        {
          id: '3',
          name: 'CRM Sistemi',
          description: 'Müşteri ilişkileri yönetim sistemi geliştirme ve entegrasyon projesi.',
          status: 'completed',
          priority: 'medium',
          progress: 100,
          startDate: '2024-06-01',
          dueDate: '2024-10-20',
          budget: 80000,
          spent: 78000,
          client: 'XYZ Corp.',
          manager: {
            id: '1',
            name: 'Ahmet Yılmaz',
            avatar: 'https://ui-avatars.com/api/?name=Ahmet+Yilmaz&background=667eea&color=fff',
            role: 'Proje Lideri'
          },
          members: [
            {
              id: '3',
              name: 'Mehmet Kaya',
              avatar: 'https://ui-avatars.com/api/?name=Mehmet+Kaya&background=2ecc71&color=fff',
              role: 'Full Stack Developer'
            }
          ],
          tasksTotal: 28,
          tasksCompleted: 28,
          tags: ['CRM', 'Web App', 'Integration'],
          createdAt: '2024-06-01',
          updatedAt: '2024-10-20'
        },
        {
          id: '4',
          name: 'Kurumsal Web Sitesi',
          description: 'Şirket tanıtım ve blog içerikli kurumsal web sitesi tasarımı.',
          status: 'planning',
          priority: 'low',
          progress: 15,
          startDate: '2024-11-15',
          dueDate: '2024-12-30',
          budget: 35000,
          spent: 5000,
          client: 'Design Studio',
          manager: {
            id: '4',
            name: 'Fatma Öz',
            avatar: 'https://ui-avatars.com/api/?name=Fatma+Oz&background=e74c3c&color=fff',
            role: 'UI/UX Designer'
          },
          members: [
            {
              id: '2',
              name: 'Ayşe Demir',
              avatar: 'https://ui-avatars.com/api/?name=Ayse+Demir&background=764ba2&color=fff',
              role: 'Frontend Developer'
            }
          ],
          tasksTotal: 15,
          tasksCompleted: 2,
          tags: ['Website', 'Design', 'Corporate'],
          createdAt: '2024-11-10',
          updatedAt: '2024-11-10'
        },
        {
          id: '5',
          name: 'API Gateway Projesi',
          description: 'Mikroservis mimarisi için API gateway geliştirme ve dokumentasyon.',
          status: 'on-hold',
          priority: 'medium',
          progress: 30,
          startDate: '2024-08-01',
          dueDate: '2024-11-30',
          budget: 60000,
          spent: 25000,
          client: 'Tech Solutions',
          manager: {
            id: '3',
            name: 'Mehmet Kaya',
            avatar: 'https://ui-avatars.com/api/?name=Mehmet+Kaya&background=2ecc71&color=fff',
            role: 'Backend Lead'
          },
          members: [
            {
              id: '5',
              name: 'Can Arslan',
              avatar: 'https://ui-avatars.com/api/?name=Can+Arslan&background=f56565&color=fff',
              role: 'DevOps Engineer'
            }
          ],
          tasksTotal: 20,
          tasksCompleted: 6,
          tags: ['API', 'Microservices', 'Documentation'],
          createdAt: '2024-08-01',
          updatedAt: '2024-09-15'
        }
      ];

      this.applyFilters();
      this.calculateStats();
      this.isLoading = false;
    }, 500);
  }

  private calculateStats(): void {
    this.stats.totalProjects = this.projects.length;
    this.stats.activeProjects = this.projects.filter(p => p.status === 'active').length;
    this.stats.completedProjects = this.projects.filter(p => p.status === 'completed').length;
    this.stats.onHoldProjects = this.projects.filter(p => p.status === 'on-hold').length;
    this.stats.totalBudget = this.projects.reduce((sum, p) => sum + p.budget, 0);
    this.stats.spentBudget = this.projects.reduce((sum, p) => sum + p.spent, 0);
    this.stats.averageProgress = this.projects.reduce((sum, p) => sum + p.progress, 0) / this.projects.length;
    
    // Gecikmiş projeler (due date geçmiş ve tamamlanmamış)
    const today = new Date();
    this.stats.overdueProjects = this.projects.filter(p => 
      new Date(p.dueDate) < today && p.status !== 'completed'
    ).length;
  }

  applyFilters(): void {
    let filtered = [...this.projects];

    // Arama filtresi
    if (this.filters.search) {
      const search = this.filters.search.toLowerCase();
      filtered = filtered.filter(project => 
        project.name.toLowerCase().includes(search) ||
        project.description.toLowerCase().includes(search) ||
        project.client.toLowerCase().includes(search) ||
        project.manager.name.toLowerCase().includes(search)
      );
    }

    // Durum filtresi
    if (this.filters.status) {
      filtered = filtered.filter(project => project.status === this.filters.status);
    }

    // Öncelik filtresi
    if (this.filters.priority) {
      filtered = filtered.filter(project => project.priority === this.filters.priority);
    }

    // Proje lideri filtresi
    if (this.filters.manager) {
      filtered = filtered.filter(project => project.manager.name === this.filters.manager);
    }

    // Müşteri filtresi
    if (this.filters.client) {
      filtered = filtered.filter(project => project.client === this.filters.client);
    }

    // Sıralama
    filtered.sort((a, b) => {
      let aValue: any;
      let bValue: any;

      switch (this.filters.sortBy) {
        case 'name':
          aValue = a.name;
          bValue = b.name;
          break;
        case 'startDate':
          aValue = new Date(a.startDate);
          bValue = new Date(b.startDate);
          break;
        case 'dueDate':
          aValue = new Date(a.dueDate);
          bValue = new Date(b.dueDate);
          break;
        case 'progress':
          aValue = a.progress;
          bValue = b.progress;
          break;
        case 'budget':
          aValue = a.budget;
          bValue = b.budget;
          break;
        default:
          aValue = a.name;
          bValue = b.name;
      }

      if (aValue < bValue) return this.filters.sortOrder === 'asc' ? -1 : 1;
      if (aValue > bValue) return this.filters.sortOrder === 'asc' ? 1 : -1;
      return 0;
    });

    this.filteredProjects = filtered;
    this.filters.currentPage = 1;
  }

  // Pagination
  get paginatedProjects(): Project[] {
    const start = (this.filters.currentPage - 1) * this.filters.itemsPerPage;
    const end = start + this.filters.itemsPerPage;
    return this.filteredProjects.slice(start, end);
  }

  get totalPages(): number {
    return Math.ceil(this.filteredProjects.length / this.filters.itemsPerPage);
  }

  get pageNumbers(): number[] {
    const pages = [];
    for (let i = 1; i <= this.totalPages; i++) {
      pages.push(i);
    }
    return pages;
  }

  // Project Actions
  viewProject(projectId: string): void {
    this.router.navigate(['/projects', projectId]);
  }

  editProject(project: Project): void {
    this.router.navigate(['/projects', project.id, 'edit']);
  }

  deleteProject(project: Project): void {
    this.projectToDelete = project;
    this.showDeleteConfirm = true;
  }

  confirmDelete(): void {
    if (this.projectToDelete) {
      this.projects = this.projects.filter(p => p.id !== this.projectToDelete!.id);
      this.applyFilters();
      this.calculateStats();
      this.showDeleteConfirm = false;
      this.projectToDelete = null;
    }
  }

  // Bulk Actions
  toggleProjectSelection(projectId: string): void {
    if (this.selectedProjects.has(projectId)) {
      this.selectedProjects.delete(projectId);
    } else {
      this.selectedProjects.add(projectId);
    }
    this.showBulkActions = this.selectedProjects.size > 0;
  }

  toggleAllSelection(): void {
    if (this.selectedProjects.size === this.paginatedProjects.length) {
      this.selectedProjects.clear();
    } else {
      this.paginatedProjects.forEach(project => this.selectedProjects.add(project.id));
    }
    this.showBulkActions = this.selectedProjects.size > 0;
  }

  bulkAction(action: 'archive' | 'delete' | 'export'): void {
    const selectedProjectIds = Array.from(this.selectedProjects);
    
    switch (action) {
      case 'archive':
        console.log('Arşivlenen projeler:', selectedProjectIds);
        break;
      case 'delete':
        this.projects = this.projects.filter(project => !selectedProjectIds.includes(project.id));
        break;
      case 'export':
        console.log('Export edilen projeler:', selectedProjectIds);
        break;
    }

    this.selectedProjects.clear();
    this.showBulkActions = false;
    this.applyFilters();
    this.calculateStats();
  }

  // Utility methods
  getStatusLabel(status: string): string {
    const option = this.statusOptions.find(s => s.value === status);
    return option ? option.label : status;
  }

  getStatusColor(status: string): string {
    const option = this.statusOptions.find(s => s.value === status);
    return option ? option.color : '#718096';
  }

  getPriorityLabel(priority: string): string {
    const option = this.priorityOptions.find(p => p.value === priority);
    return option ? option.label : priority;
  }

  getPriorityColor(priority: string): string {
    const option = this.priorityOptions.find(p => p.value === priority);
    return option ? option.color : '#718096';
  }

  formatCurrency(amount: number): string {
    return new Intl.NumberFormat('tr-TR', {
      style: 'currency',
      currency: 'TRY'
    }).format(amount);
  }

  formatDate(dateString: string): string {
    return new Date(dateString).toLocaleDateString('tr-TR');
  }

  getDaysRemaining(dueDate: string): number {
    const today = new Date();
    const due = new Date(dueDate);
    const diffTime = due.getTime() - today.getTime();
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  }

  isOverdue(project: Project): boolean {
    return this.getDaysRemaining(project.dueDate) < 0 && project.status !== 'completed';
  }

  // DEĞİŞTİRİLEN METODLar - Modal yerine route yönlendirmesi
  addNewProject(): void {
    this.router.navigate(['/projects/create']);
  }

  exportProjects(): void {
    console.log('Projeler export ediliyor...');
  }

  resetFilters(): void {
    this.filters = {
      search: '',
      status: '',
      priority: '',
      manager: '',
      client: '',
      sortBy: 'name',
      sortOrder: 'asc',
      itemsPerPage: 12,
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
}