// src/app/features/projects/projects.routes.ts
import { Routes } from '@angular/router';
import { AuthGuard } from '../../core/guards/auth.guard';

export const projectRoutes: Routes = [
  {
    path: '',
    canActivate: [AuthGuard],
    loadComponent: () =>
      import('./components/project-list/project-list.component').then(
        (c) => c.ProjectListComponent
      ),
    title: 'Proje Listesi'
  },
  {
    path: 'create',
    canActivate: [AuthGuard],
    loadComponent: () =>
      import('./components/project-create/project-create.component').then(
        (c) => c.ProjectCreateComponent
      ),
    title: 'Yeni Proje Oluştur'
  },
  {
    path: ':id',
    canActivate: [AuthGuard],
    loadComponent: () =>
      import('./components/project-detail/project-detail.component').then(
        (c) => c.ProjectDetailComponent
      ),
    title: 'Proje Detayı'
  },
  // Düzenleme bileşeni henüz yoksa, bu rota geçici olarak devre dışı bırakıldı
];