// src/app/features/notifications/notifications.routes.ts
import { Routes } from '@angular/router';

export const notificationRoutes: Routes = [
  {
    path: '',
    loadComponent: () =>
      import(
        './components/notifications-list/notification-list.component'
      ).then((c) => c.NotificationListComponent),
    title: 'Bildirimler',
  },
  {
    path: 'settings',
    loadComponent: () =>
      import(
        './components/notification-settings/notification-settings.component'
      ).then((c) => c.NotificationSettingsComponent),
    title: 'Bildirim Ayarları',
  },
];