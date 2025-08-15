// src/app/features/tasks/tasks.routes.ts
import { Routes } from '@angular/router';
import { AuthGuard } from '../../core/guards/auth.guard';

export const taskRoutes: Routes = [
  {
    path: '',
    canActivate: [AuthGuard],
    loadComponent: () =>
      import('./components/task-list/task-list.component')
        .then((c) => c.TaskListComponent),
    title: 'Görev Listesi'
  }
  // Task detail route geçici olarak kaldırıldı
  // Eklemek için task-detail.component.ts dosyasını oluşturun
];