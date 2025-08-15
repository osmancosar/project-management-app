// src/app/features/reports/components/reports-dashboard/reports-dashboard.component.ts
import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { Location, CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

interface DateFilter {
  preset: string;
  start: string;
  end: string;
}

interface Filters {
  dateRange: DateFilter;
}

interface ReportTab {
  id: string;
  label: string;
  icon: string;
}

interface KeyMetric {
  icon: string;
  color: string;
  title: string;
  value: string;
  description: string;
  change: number;
  changeType: 'increase' | 'decrease' | 'stable';
}

interface ChartDataset {
  data: number[];
  backgroundColor?: string[];
  borderColor?: string;
  borderWidth?: number;
}

interface ChartData {
  labels: string[];
  datasets: ChartDataset[];
}

interface ProjectPerformance {
  projectId: string;
  projectName: string;
  completionRate: number;
  tasksCompleted: number;
  tasksTotal: number;
  efficiency: number;
  budget: {
    allocated: number;
    spent: number;
    remaining: number;
  };
  timeline: {
    planned: string;
    actual: string;
    daysDeviation: number;
  };
  teamSize: number;
  status: string;
}

interface TeamMember {
  memberId: string;
  name: string;
  role: string;
  avatar: string;
  performance: string;
  tasksCompleted: number;
  tasksAssigned: number;
  efficiency: number;
  hoursLogged: number;
  projects: string[];
}

interface TimeAnalysis {
  period: string;
  productivity: number;
  totalHours: number;
  billableHours: number;
  overtime: number;
  distribution: {
    development: number;
    meetings: number;
    documentation: number;
    testing: number;
    other: number;
  };
}

@Component({
  selector: 'app-reports-dashboard',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './reports-dashboard.component.html',
  styleUrls: ['./reports-dashboard.component.scss']
})
export class ReportsDashboardComponent implements OnInit {
  isLoading = false;
  activeTab = 'overview';
  Math = Math; // Template'de Math fonksiyonları kullanmak için

  filters: Filters = {
    dateRange: {
      preset: 'last30days',
      start: '',
      end: ''
    }
  };

  datePresets = [
    { value: 'last7days', label: 'Son 7 Gün' },
    { value: 'last30days', label: 'Son 30 Gün' },
    { value: 'last3months', label: 'Son 3 Ay' },
    { value: 'last6months', label: 'Son 6 Ay' },
    { value: 'lastyear', label: 'Son 1 Yıl' },
    { value: 'custom', label: 'Özel Tarih' }
  ];

  reportTabs: ReportTab[] = [
    { id: 'overview', label: 'Genel Bakış', icon: '📊' },
    { id: 'projects', label: 'Projeler', icon: '📁' },
    { id: 'team', label: 'Ekip', icon: '👥' },
    { id: 'time', label: 'Zaman', icon: '⏰' },
    { id: 'budget', label: 'Bütçe', icon: '💰' }
  ];

  keyMetrics: KeyMetric[] = [
    {
      icon: '🎯',
      color: '#3b82f6',
      title: 'Proje Tamamlama',
      value: '87%',
      description: 'Ortalama proje tamamlama oranı',
      change: 12,
      changeType: 'increase'
    },
    {
      icon: '👥',
      color: '#10b981',
      title: 'Ekip Verimliliği',
      value: '94%',
      description: 'Ekip performans ortalaması',
      change: 8,
      changeType: 'increase'
    },
    {
      icon: '⏰',
      color: '#f59e0b',
      title: 'Zamanında Teslimat',
      value: '82%',
      description: 'Projeler zamanında teslim edildi',
      change: -3,
      changeType: 'decrease'
    },
    {
      icon: '💰',
      color: '#8b5cf6',
      title: 'Bütçe Kullanımı',
      value: '₺2.4M',
      description: 'Toplam harcanan bütçe',
      change: 15,
      changeType: 'increase'
    }
  ];

  projectsChart: ChartData = {
    labels: ['Aktif', 'Tamamlandı', 'Beklemede', 'İptal'],
    datasets: [{
      data: [12, 45, 8, 3],
      backgroundColor: ['#3b82f6', '#10b981', '#f59e0b', '#ef4444']
    }]
  };

  tasksChart: ChartData = {
    labels: ['Oca', 'Şub', 'Mar', 'Nis', 'May', 'Haz'],
    datasets: [{
      data: [120, 135, 140, 158, 162, 175],
      borderColor: '#3b82f6',
      backgroundColor: ['rgba(59, 130, 246, 0.1)']
    }]
  };

  teamProductivityChart: ChartData = {
    labels: ['Ali Yılmaz', 'Ayşe Kaya', 'Mehmet Demir', 'Fatma Şen'],
    datasets: [{
      data: [95, 88, 92, 85],
      backgroundColor: ['#3b82f6', '#10b981', '#f59e0b', '#8b5cf6']
    }]
  };

  timeDistributionChart: ChartData = {
    labels: ['Geliştirme', 'Toplantı', 'Dokümantasyon', 'Test', 'Diğer'],
    datasets: [{
      data: [45, 20, 15, 12, 8],
      backgroundColor: ['#3b82f6', '#f59e0b', '#10b981', '#8b5cf6', '#6b7280']
    }]
  };

  budgetChart: ChartData = {
    labels: ['Q1 2024', 'Q2 2024', 'Q3 2024', 'Q4 2024'],
    datasets: [
      {
        data: [500000, 750000, 600000, 800000],
        backgroundColor: ['#dbeafe', '#dbeafe', '#dbeafe', '#dbeafe']
      },
      {
        data: [480000, 720000, 620000, 750000],
        backgroundColor: ['#3b82f6', '#3b82f6', '#3b82f6', '#3b82f6']
      }
    ]
  };

  projectPerformances: ProjectPerformance[] = [
    {
      projectId: 'PRJ001',
      projectName: 'E-Ticaret Platformu',
      completionRate: 85,
      tasksCompleted: 34,
      tasksTotal: 40,
      efficiency: 92,
      budget: {
        allocated: 500000,
        spent: 425000,
        remaining: 75000
      },
      timeline: {
        planned: '2024-12-15',
        actual: '2024-12-20',
        daysDeviation: 5
      },
      teamSize: 8,
      status: 'active'
    },
    {
      projectId: 'PRJ002',
      projectName: 'Mobil Uygulama',
      completionRate: 100,
      tasksCompleted: 25,
      tasksTotal: 25,
      efficiency: 95,
      budget: {
        allocated: 300000,
        spent: 285000,
        remaining: 15000
      },
      timeline: {
        planned: '2024-11-30',
        actual: '2024-11-28',
        daysDeviation: -2
      },
      teamSize: 5,
      status: 'completed'
    },
    {
      projectId: 'PRJ003',
      projectName: 'CRM Sistemi',
      completionRate: 65,
      tasksCompleted: 26,
      tasksTotal: 40,
      efficiency: 78,
      budget: {
        allocated: 400000,
        spent: 260000,
        remaining: 140000
      },
      timeline: {
        planned: '2025-01-15',
        actual: '2025-01-15',
        daysDeviation: 0
      },
      teamSize: 6,
      status: 'active'
    }
  ];

  teamMemberStats: TeamMember[] = [
    {
      memberId: 'TM001',
      name: 'Ali Yılmaz',
      role: 'Senior Developer',
      avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=60&h=60&fit=crop&crop=face',
      performance: 'excellent',
      tasksCompleted: 24,
      tasksAssigned: 26,
      efficiency: 95,
      hoursLogged: 168,
      projects: ['E-Ticaret', 'CRM']
    },
    {
      memberId: 'TM002',
      name: 'Ayşe Kaya',
      role: 'UI/UX Designer',
      avatar: 'https://images.unsplash.com/photo-1494790108755-2616b612b601?w=60&h=60&fit=crop&crop=face',
      performance: 'good',
      tasksCompleted: 18,
      tasksAssigned: 20,
      efficiency: 88,
      hoursLogged: 156,
      projects: ['Mobil App', 'E-Ticaret']
    },
    {
      memberId: 'TM003',
      name: 'Mehmet Demir',
      role: 'DevOps Engineer',
      avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=60&h=60&fit=crop&crop=face',
      performance: 'good',
      tasksCompleted: 15,
      tasksAssigned: 16,
      efficiency: 92,
      hoursLogged: 144,
      projects: ['CRM', 'Altyapı']
    }
  ];

  timeAnalysis: TimeAnalysis[] = [
    {
      period: 'Bu Ay',
      productivity: 92,
      totalHours: 1680,
      billableHours: 1512,
      overtime: 120,
      distribution: {
        development: 45,
        meetings: 20,
        documentation: 15,
        testing: 12,
        other: 8
      }
    },
    {
      period: 'Geçen Ay',
      productivity: 88,
      totalHours: 1640,
      billableHours: 1476,
      overtime: 96,
      distribution: {
        development: 42,
        meetings: 22,
        documentation: 16,
        testing: 14,
        other: 6
      }
    }
  ];

  constructor(
    private router: Router,
    private location: Location
  ) {}

  ngOnInit(): void {
    this.loadReports();
  }

  loadReports(): void {
    this.isLoading = true;
    // Simulate API call
    setTimeout(() => {
      this.isLoading = false;
    }, 1000);
  }

  goBack(): void {
    this.location.back();
  }

  setActiveTab(tabId: string): void {
    this.activeTab = tabId;
  }

  onDateRangeChange(): void {
    console.log('Date range changed:', this.filters.dateRange);
    this.loadReports();
  }

  exportReport(format: string): void {
    console.log(`Exporting report as ${format}`);
    // Export logic here
  }

  goToProject(projectId: string): void {
    this.router.navigate(['/projects', projectId]);
  }

  goToUser(memberId: string): void {
    this.router.navigate(['/users', memberId]);
  }

  formatCurrency(amount: number): string {
    return new Intl.NumberFormat('tr-TR', {
      style: 'currency',
      currency: 'TRY',
      minimumFractionDigits: 0
    }).format(amount);
  }

  formatDate(dateString: string): string {
    return new Date(dateString).toLocaleDateString('tr-TR');
  }

  getStatusBadgeClass(status: string): string {
    switch (status) {
      case 'active': return 'active';
      case 'completed': return 'completed';
      case 'pending': return 'pending';
      case 'cancelled': return 'cancelled';
      default: return 'pending';
    }
  }

  getStatusText(status: string): string {
    switch (status) {
      case 'active': return 'Aktif';
      case 'completed': return 'Tamamlandı';
      case 'pending': return 'Beklemede';
      case 'cancelled': return 'İptal';
      default: return 'Bilinmiyor';
    }
  }

  getPerformanceBadgeClass(performance: string): string {
    return performance;
  }

  getPerformanceText(performance: string): string {
    switch (performance) {
      case 'excellent': return 'Mükemmel';
      case 'good': return 'İyi';
      case 'average': return 'Ortalama';
      default: return 'Ortalama';
    }
  }

  // Template helper methods
  getTasksAverage(): number {
    const data = this.tasksChart.datasets[0].data;
    return Math.round(data.reduce((a, b) => a + b, 0) / data.length);
  }

  getTasksMax(): number {
    return Math.max(...this.tasksChart.datasets[0].data);
  }

  getTotalAllocatedBudget(): number {
    return this.projectPerformances.reduce((sum, p) => sum + p.budget.allocated, 0);
  }

  getTotalSpentBudget(): number {
    return this.projectPerformances.reduce((sum, p) => sum + p.budget.spent, 0);
  }

  getTotalRemainingBudget(): number {
    return this.projectPerformances.reduce((sum, p) => sum + p.budget.remaining, 0);
  }

  getBudgetBarWidth(quarterIndex: number, datasetIndex: number): number {
    const data = this.budgetChart.datasets[datasetIndex].data[quarterIndex];
    const maxValue = Math.max(...this.budgetChart.datasets[0].data);
    return (data / maxValue) * 100;
  }
}