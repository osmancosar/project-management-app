// src/app/features/notifications/components/notification-list/notification-list.component.ts
import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { Location, CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { NotificationService, AppNotification } from '../../services/notification.service';

type FilterType = 'all' | 'unread' | 'read';
type NotificationType = 'all' | 'info' | 'success' | 'warning' | 'error' | 'project' | 'task' | 'system';
type PriorityType = 'all' | 'low' | 'medium' | 'high';

@Component({
  selector: 'app-notification-list',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './notification-list.component.html',
  styleUrls: ['./notification-list.component.scss']
})
export class NotificationListComponent implements OnInit {
  notifications: AppNotification[] = [];
  filteredNotifications: AppNotification[] = [];
  unreadCount = 0;
  
  // Filters
  selectedFilter: FilterType = 'all';
  selectedType: NotificationType = 'all';
  selectedPriority: PriorityType = 'all';
  
  // UI states
  isLoading = false;
  showDeleteConfirm = false;
  notificationToDelete: string | null = null;

  filterOptions = [
    { value: 'all' as const, label: 'Tümü', icon: '📋' },
    { value: 'unread' as const, label: 'Okunmamış', icon: '🔵' },
    { value: 'read' as const, label: 'Okunmuş', icon: '✅' }
  ];

  typeOptions = [
    { value: 'all' as const, label: 'Tüm Türler', icon: '📋' },
    { value: 'info' as const, label: 'Bilgi', icon: 'ℹ️' },
    { value: 'success' as const, label: 'Başarılı', icon: '✅' },
    { value: 'warning' as const, label: 'Uyarı', icon: '⚠️' },
    { value: 'error' as const, label: 'Hata', icon: '❌' },
    { value: 'project' as const, label: 'Proje', icon: '📁' },
    { value: 'task' as const, label: 'Görev', icon: '📝' },
    { value: 'system' as const, label: 'Sistem', icon: '⚙️' }
  ];

  priorityOptions = [
    { value: 'all' as const, label: 'Tüm Öncelikler', icon: '📋' },
    { value: 'high' as const, label: 'Yüksek', icon: '🔴' },
    { value: 'medium' as const, label: 'Orta', icon: '🟡' },
    { value: 'low' as const, label: 'Düşük', icon: '🟢' }
  ];

  constructor(
    private notificationService: NotificationService,
    private router: Router,
    private location: Location
  ) {}

  ngOnInit(): void {
    this.loadNotifications();
  }

  private loadNotifications(): void {
    this.isLoading = true;
    
    this.notificationService.getNotifications().subscribe((notifications: AppNotification[]) => {
      this.notifications = notifications;
      this.applyFilters();
      this.isLoading = false;
    });

    this.notificationService.getUnreadCount().subscribe((count: number) => {
      this.unreadCount = count;
    });
  }

  applyFilters(): void {
    let filtered = [...this.notifications];

    // Read status filter
    if (this.selectedFilter === 'unread') {
      filtered = filtered.filter(n => !n.isRead);
    } else if (this.selectedFilter === 'read') {
      filtered = filtered.filter(n => n.isRead);
    }

    // Type filter
    if (this.selectedType !== 'all') {
      filtered = filtered.filter(n => n.type === this.selectedType);
    }

    // Priority filter
    if (this.selectedPriority !== 'all') {
      filtered = filtered.filter(n => n.priority === this.selectedPriority);
    }

    this.filteredNotifications = filtered;
  }

  onFilterChange(): void {
    this.applyFilters();
  }

  markAsRead(notification: AppNotification): void {
    if (!notification.isRead) {
      this.notificationService.markAsRead(notification.id);
    }

    // Navigate to action URL if exists
    if (notification.actionUrl) {
      this.router.navigate([notification.actionUrl]);
    }
  }

  markAllAsRead(): void {
    this.notificationService.markAllAsRead();
  }

  confirmDelete(notificationId: string): void {
    this.notificationToDelete = notificationId;
    this.showDeleteConfirm = true;
  }

  deleteNotification(): void {
    if (this.notificationToDelete) {
      this.notificationService.deleteNotification(this.notificationToDelete);
      this.notificationToDelete = null;
    }
    this.showDeleteConfirm = false;
  }

  cancelDelete(): void {
    this.notificationToDelete = null;
    this.showDeleteConfirm = false;
  }

  deleteAllRead(): void {
    this.notificationService.deleteAllRead();
  }

  goBack(): void {
    this.location.back();
  }

  goToSettings(): void {
    this.router.navigate(['/notifications/settings']);
  }

  getNotificationIcon(type: AppNotification['type']): string {
    return this.notificationService.getNotificationIcon(type);
  }

  getNotificationColor(type: AppNotification['type']): string {
    return this.notificationService.getNotificationColor(type);
  }

  getPriorityColor(priority: AppNotification['priority']): string {
    return this.notificationService.getPriorityColor(priority);
  }

  formatTimeAgo(date: Date): string {
    return this.notificationService.formatTimeAgo(date);
  }

  getPriorityText(priority: AppNotification['priority']): string {
    const texts: Record<AppNotification['priority'], string> = {
      low: 'Düşük',
      medium: 'Orta',
      high: 'Yüksek'
    };
    return texts[priority];
  }

  getTypeText(type: AppNotification['type']): string {
    const texts: Record<AppNotification['type'], string> = {
      info: 'Bilgi',
      success: 'Başarılı',
      warning: 'Uyarı',
      error: 'Hata',
      project: 'Proje',
      task: 'Görev',
      system: 'Sistem'
    };
    return texts[type];
  }

  hasFilters(): boolean {
    return this.selectedFilter !== 'all' || 
           this.selectedType !== 'all' || 
           this.selectedPriority !== 'all';
  }

  clearFilters(): void {
    this.selectedFilter = 'all';
    this.selectedType = 'all';
    this.selectedPriority = 'all';
    this.applyFilters();
  }

  getFilteredCount(): number {
    return this.filteredNotifications.length;
  }

  getTotalCount(): number {
    return this.notifications.length;
  }

  trackByNotificationId(index: number, notification: AppNotification): string {
    return notification.id;
  }
}