// src/app/core/services/notification.service.ts
import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

export interface Notification {
  id: string;
  type: 'success' | 'error' | 'warning' | 'info';
  title?: string;
  message: string;
  duration?: number;
  persistent?: boolean;
  action?: {
    label: string;
    handler: () => void;
  };
  createdAt: Date;
}

@Injectable({
  providedIn: 'root'
})
export class NotificationService {
  private notificationsSubject = new BehaviorSubject<Notification[]>([]);
  public notifications$ = this.notificationsSubject.asObservable();

  private defaultDurations = {
    success: 4000,
    error: 6000,
    warning: 5000,
    info: 4000
  };

  constructor() {}

  private generateId(): string {
    return 'notification_' + Math.random().toString(36).substr(2, 9);
  }

  private addNotification(notification: Notification): void {
    const currentNotifications = this.notificationsSubject.value;
    this.notificationsSubject.next([...currentNotifications, notification]);

    // Konsola da yazdır (geliştirme için)
    console.log(`[${notification.type.toUpperCase()}] ${notification.message}`);

    // Otomatik kaldırma
    if (!notification.persistent) {
      const duration = notification.duration || this.defaultDurations[notification.type];
      setTimeout(() => {
        this.removeNotification(notification.id);
      }, duration);
    }
  }

  showSuccess(message: string, title?: string, options?: Partial<Notification>): void {
    const notification: Notification = {
      id: this.generateId(),
      type: 'success',
      title: title || 'Başarılı',
      message,
      createdAt: new Date(),
      ...options
    };
    this.addNotification(notification);
  }

  showError(message: string, title?: string, options?: Partial<Notification>): void {
    const notification: Notification = {
      id: this.generateId(),
      type: 'error',
      title: title || 'Hata',
      message,
      createdAt: new Date(),
      ...options
    };
    this.addNotification(notification);
  }

  showWarning(message: string, title?: string, options?: Partial<Notification>): void {
    const notification: Notification = {
      id: this.generateId(),
      type: 'warning',
      title: title || 'Uyarı',
      message,
      createdAt: new Date(),
      ...options
    };
    this.addNotification(notification);
  }

  showInfo(message: string, title?: string, options?: Partial<Notification>): void {
    const notification: Notification = {
      id: this.generateId(),
      type: 'info',
      title: title || 'Bilgi',
      message,
      createdAt: new Date(),
      ...options
    };
    this.addNotification(notification);
  }

  removeNotification(id: string): void {
    const currentNotifications = this.notificationsSubject.value;
    const filteredNotifications = currentNotifications.filter(n => n.id !== id);
    this.notificationsSubject.next(filteredNotifications);
  }

  clearAll(): void {
    this.notificationsSubject.next([]);
  }

  // Toast benzeri hızlı metodlar
  toast(message: string, type: 'success' | 'error' | 'warning' | 'info' = 'info'): void {
    const notification: Notification = {
      id: this.generateId(),
      type,
      message,
      duration: 3000,
      createdAt: new Date()
    };
    this.addNotification(notification);
  }

  // Kalıcı bildirimler için
  showPersistent(message: string, type: 'success' | 'error' | 'warning' | 'info', title?: string): string {
    const notification: Notification = {
      id: this.generateId(),
      type,
      title,
      message,
      persistent: true,
      createdAt: new Date()
    };
    this.addNotification(notification);
    return notification.id;
  }

  // Actionable bildirimler için
  showActionable(
    message: string, 
    actionLabel: string, 
    actionHandler: () => void, 
    type: 'success' | 'error' | 'warning' | 'info' = 'info',
    title?: string
  ): string {
    const notification: Notification = {
      id: this.generateId(),
      type,
      title,
      message,
      action: {
        label: actionLabel,
        handler: actionHandler
      },
      persistent: true,
      createdAt: new Date()
    };
    this.addNotification(notification);
    return notification.id;
  }
}