// src/app/app.routes.ts
import { Routes } from '@angular/router';
import { AuthGuard } from './core/guards/auth.guard';

export const routes: Routes = [
  // Ana sayfa - authentication gerekli
  {
    path: '',
    redirectTo: '/auth/login',
    pathMatch: 'full',
  },

  // Authentication rotaları - lazy loading
  {
    path: 'auth',
    loadChildren: () =>
      import('./features/auth/auth.routes').then((r) => r.authRoutes),
  },

  // Dashboard - authentication gerekli
  {
    path: 'dashboard',
    canActivate: [AuthGuard],
    loadComponent: () =>
      import(
        './features/dashboard/components/dashboard/dashboard.component'
      ).then((c) => c.DashboardComponent),
  },

  // Kullanıcı Yönetimi - authentication gerekli
  {
    path: 'users',
    canActivate: [AuthGuard],
    loadComponent: () =>
      import(
        './features/users/components/user-management/user-management.component'
      ).then((c) => c.UserManagementComponent),
    title: 'Kullanıcı Yönetimi',
  },

  // Projeler - authentication gerekli (GERİ EKLENDİ)
  {
    path: 'projects',
    canActivate: [AuthGuard],
    loadChildren: () =>
      import('./features/project/projects.routes').then(
        (r) => r.projectRoutes
      ),
  },

  // Görevler - authentication gerekli (GERİ EKLENDİ)
  {
    path: 'tasks',
    canActivate: [AuthGuard],
    loadChildren: () =>
      import('./features/tasks/tasks.routes').then((r) => r.taskRoutes),
  },

  // Raporlar - authentication gerekli
  {
    path: 'reports',
    canActivate: [AuthGuard],
    loadComponent: () =>
      import(
        './features/reports/components/reports-dashboard/reports-dashboard.component'
      ).then((c) => c.ReportsDashboardComponent),
    title: 'Raporlar',
  },

  // Bildirimler - authentication gerekli
  {
    path: 'notifications',
    canActivate: [AuthGuard],
    loadChildren: () =>
      import('./features/notifications/notifications.routes').then(
        (r) => r.notificationRoutes
      ),
  },

  // Workspace Test - authentication gerekli
  {
    path: 'workspace-test',
    canActivate: [AuthGuard],
    loadComponent: () =>
      import('./features/workspace/components/workspace-test/workspace-test.component').then(
        (c) => c.WorkspaceTestComponent
      ),
    title: 'Workspace Test',
  },

  // Workspace Routes - authentication gerekli
  {
    path: 'workspace',
    canActivate: [AuthGuard],
    loadChildren: () =>
      import('./features/workspace/workspace.routes').then(
        (r) => r.workspaceRoutes
      ),
  },

  // Project Detail - authentication gerekli (GERİ EKLENDİ)
  {
    path: 'projects/:id',
    canActivate: [AuthGuard],
    loadComponent: () =>
      import(
        './features/project/components/project-detail/project-detail.component'
      ).then((c) => c.ProjectDetailComponent),
  },

  // 404 sayfası - auth'a yönlendir
  {
    path: '**',
    redirectTo: '/auth/login',
  },
];