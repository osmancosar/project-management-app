// src/app/features/notifications/services/notification.service.ts
import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { map } from 'rxjs/operators';

export type NotificationType =
  | 'info'
  | 'success'
  | 'warning'
  | 'error'
  | 'project'
  | 'task'
  | 'system';

export type NotificationPriority = 'low' | 'medium' | 'high';

export interface AppNotification {
  id: string;
  type: NotificationType;
  title: string;
  message: string;
  priority: NotificationPriority;
  isRead: boolean;
  actionUrl?: string;
  createdAt: Date;
  userId: string;
  metadata?: {
    projectId?: string;
    taskId?: string;
    senderId?: string;
    [key: string]: any;
  };
}

export interface NotificationSettings {
  email: {
    enabled: boolean;
    projectUpdates: boolean;
    taskAssignments: boolean;
    deadlineReminders: boolean;
    systemNotifications: boolean;
  };
  inApp: {
    enabled: boolean;
    sound: boolean;
    desktop: boolean;
    projectUpdates: boolean;
    taskAssignments: boolean;
    deadlineReminders: boolean;
    systemNotifications: boolean;
  };
  frequency: 'immediate' | 'daily' | 'weekly';
}

@Injectable({ providedIn: 'root' })
export class NotificationService {
  private readonly notificationsSubject = new BehaviorSubject<AppNotification[]>(this.createInitialData());
  private readonly settingsSubject = new BehaviorSubject<NotificationSettings>(this.getDefaultSettings());
  
  readonly notifications$: Observable<AppNotification[]> = this.notificationsSubject.asObservable();
  readonly unreadCount$: Observable<number> = this.notifications$.pipe(
    map((items) => items.filter((n) => !n.isRead).length)
  );
  readonly settings$: Observable<NotificationSettings> = this.settingsSubject.asObservable();

  getNotifications(): Observable<AppNotification[]> {
    return this.notifications$;
  }

  getUnreadCount(): Observable<number> {
    return this.unreadCount$;
  }

  getSettings(): Observable<NotificationSettings> {
    return this.settings$;
  }

  markAsRead(notificationId: string): void {
    const next = this.notificationsSubject.value.map((n) =>
      n.id === notificationId ? { ...n, isRead: true } : n
    );
    this.notificationsSubject.next(next);
  }

  markAllAsRead(): void {
    const next = this.notificationsSubject.value.map((n) => ({ ...n, isRead: true }));
    this.notificationsSubject.next(next);
  }

  deleteNotification(notificationId: string): void {
    const next = this.notificationsSubject.value.filter((n) => n.id !== notificationId);
    this.notificationsSubject.next(next);
  }

  deleteAllRead(): void {
    const next = this.notificationsSubject.value.filter((n) => !n.isRead);
    this.notificationsSubject.next(next);
  }

  addNotification(notification: Omit<AppNotification, 'id' | 'createdAt'>): void {
    const newNotification: AppNotification = {
      ...notification,
      id: this.generateId(),
      createdAt: new Date()
    };

    const notifications = [newNotification, ...this.notificationsSubject.value];
    this.notificationsSubject.next(notifications);

    // In-app bildirim göster
    if (this.settingsSubject.value.inApp.enabled) {
      this.showInAppNotification(newNotification);
    }
  }

  updateSettings(settings: NotificationSettings): void {
    this.settingsSubject.next(settings);
    localStorage.setItem('notificationSettings', JSON.stringify(settings));
  }

  private showInAppNotification(notification: AppNotification): void {
    // Desktop notification göster
    if (this.settingsSubject.value.inApp.desktop && 'Notification' in window) {
      if (Notification.permission === 'granted') {
        new Notification(notification.title, {
          body: notification.message,
          icon: '/assets/icons/notification.png'
        });
      } else if (Notification.permission !== 'denied') {
        Notification.requestPermission().then(permission => {
          if (permission === 'granted') {
            new Notification(notification.title, {
              body: notification.message,
              icon: '/assets/icons/notification.png'
            });
          }
        });
      }
    }

    // Ses çal
    if (this.settingsSubject.value.inApp.sound) {
      const audio = new Audio('data:audio/wav;base64,UklGRnoGAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQoGAACBhYqFbF1fdJivrJBhNjVgodDbq2EcBj+a2/LDciUFLIHO8tiJNwgZaLvt559NEAxQp+PwtmMcBjiR1/LMeSwFJHfH8N2QQAoUXrTp66hVFApGn+DyvmAaBDmL0fPTgjEGIGi+8N2SOAoUWrLt6qJYFgxNod7wuGEaBDSF0fHNeSsFJHPEiJJBCwkRXbTpoaN8EwkRZLfq66ZPDQtJnt/zr10gAT2H0O6EKAcigdDsj2ooDgdKmdn0rm0gAjqBru7V2Z+NMnPhH+Hx8fH4AGBg8QGFhAEKB==');
      audio.volume = 0.3;
      audio.play().catch(() => {
        // Ses çalınamazsa sessizce devam et
      });
    }
  }

  requestNotificationPermission(): Promise<NotificationPermission> {
    if ('Notification' in window) {
      return Notification.requestPermission();
    }
    return Promise.resolve('denied');
  }

  getNotificationIcon(type: NotificationType): string {
    const icons: Record<NotificationType, string> = {
      info: 'ℹ️',
      success: '✅',
      warning: '⚠️',
      error: '❌',
      project: '📁',
      task: '📝',
      system: '⚙️',
    };
    return icons[type];
  }

  getNotificationColor(type: NotificationType): string {
    const colors: Record<NotificationType, string> = {
      info: '#3b82f6',
      success: '#10b981',
      warning: '#f59e0b',
      error: '#ef4444',
      project: '#6366f1',
      task: '#8b5cf6',
      system: '#6b7280',
    };
    return colors[type];
  }

  getPriorityColor(priority: NotificationPriority): string {
    const map: Record<NotificationPriority, string> = {
      high: '#ef4444',
      medium: '#f59e0b',
      low: '#10b981',
    };
    return map[priority];
  }

  formatTimeAgo(date: Date): string {
    const now = new Date().getTime();
    const then = new Date(date).getTime();
    const diffMs = Math.max(0, now - then);
    const minutes = Math.floor(diffMs / 60000);
    if (minutes < 1) return 'Az önce';
    if (minutes < 60) return `${minutes} dakika önce`;
    const hours = Math.floor(minutes / 60);
    if (hours < 24) return `${hours} saat önce`;
    const days = Math.floor(hours / 24);
    if (days < 30) return `${days} gün önce`;
    const months = Math.floor(days / 30);
    if (months < 12) return `${months} ay önce`;
    const years = Math.floor(months / 12);
    return `${years} yıl önce`;
  }

  private getDefaultSettings(): NotificationSettings {
    // LocalStorage'dan ayarları yükle
    const savedSettings = localStorage.getItem('notificationSettings');
    if (savedSettings) {
      try {
        return JSON.parse(savedSettings);
      } catch (error) {
        console.error('Bildirim ayarları yüklenirken hata:', error);
      }
    }

    // Default ayarlar
    return {
      email: {
        enabled: true,
        projectUpdates: true,
        taskAssignments: true,
        deadlineReminders: true,
        systemNotifications: false
      },
      inApp: {
        enabled: true,
        sound: true,
        desktop: true,
        projectUpdates: true,
        taskAssignments: true,
        deadlineReminders: true,
        systemNotifications: true
      },
      frequency: 'immediate'
    };
  }

  private createInitialData(): AppNotification[] {
    const now = new Date();
    return [
      {
        id: this.generateId(),
        type: 'task',
        title: 'Yeni Görev Atandı',
        message: 'E-Ticaret Platformu projesinde "API entegrasyonu" görevi size atandı.',
        priority: 'high',
        isRead: false,
        actionUrl: '/tasks/1',
        createdAt: new Date(now.getTime() - 5 * 60 * 1000), // 5 dakika önce
        userId: 'current-user',
        metadata: {
          projectId: 'PRJ001',
          taskId: 'TSK001',
          senderId: 'user-2'
        }
      },
      {
        id: this.generateId(),
        type: 'project',
        title: 'Proje Durumu Güncellendi',
        message: 'Mobil Uygulama projesi "Tamamlandı" durumuna geçirildi.',
        priority: 'medium',
        isRead: false,
        actionUrl: '/projects/2',
        createdAt: new Date(now.getTime() - 30 * 60 * 1000), // 30 dakika önce
        userId: 'current-user',
        metadata: {
          projectId: 'PRJ002',
          senderId: 'user-3'
        }
      },
      {
        id: this.generateId(),
        type: 'warning',
        title: 'Deadline Yaklaşıyor',
        message: 'CRM Sistemi projesi için son tarih 2 gün sonra.',
        priority: 'high',
        isRead: true,
        actionUrl: '/projects/3',
        createdAt: new Date(now.getTime() - 2 * 60 * 60 * 1000), // 2 saat önce
        userId: 'current-user',
        metadata: {
          projectId: 'PRJ003'
        }
      },
      {
        id: this.generateId(),
        type: 'system',
        title: 'Sistem Güncellemesi',
        message: 'Sistem bakımı 23:00-01:00 saatleri arasında yapılacak.',
        priority: 'low',
        isRead: true,
        createdAt: new Date(now.getTime() - 24 * 60 * 60 * 1000), // 1 gün önce
        userId: 'current-user'
      },
      {
        id: this.generateId(),
        type: 'info',
        title: 'Yeni Ekip Üyesi',
        message: 'Ahmet Yılmaz ekibe katıldı ve E-Ticaret projesine atandı.',
        priority: 'low',
        isRead: true,
        actionUrl: '/users',
        createdAt: new Date(now.getTime() - 3 * 24 * 60 * 60 * 1000), // 3 gün önce
        userId: 'current-user',
        metadata: {
          projectId: 'PRJ001',
          senderId: 'admin'
        }
      },
      {
        id: this.generateId(),
        type: 'success',
        title: 'Görev Tamamlandı',
        message: 'Kullanıcı arayüzü tasarımı görevi başarıyla tamamlandı.',
        priority: 'medium',
        isRead: false,
        actionUrl: '/tasks/2',
        createdAt: new Date(now.getTime() - 10 * 60 * 1000), // 10 dakika önce
        userId: 'current-user',
        metadata: {
          taskId: 'TSK002',
          projectId: 'PRJ002',
          senderId: 'user-4'
        }
      }
    ];
  }

  private generateId(): string {
    return 'ntf_' + Math.random().toString(36).slice(2, 10);
  }
}