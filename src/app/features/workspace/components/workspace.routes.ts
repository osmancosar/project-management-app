// src/app/features/workspace/workspace.routes.ts
import { Routes } from '@angular/router';

export const workspaceRoutes: Routes = [
  {
    path: 'create',
    loadComponent: () =>
      import('../components/workspace-create/workspace-create.component').then(
        (c) => c.WorkspaceCreateComponent
      ),
    title: 'Yeni Çalışma Alanı',
  },
  {
    path: ':id/settings',
    loadComponent: () =>
      import('../components/workspace-settings/workspace-settings.component').then(
        (c) => c.WorkspaceSettingsComponent
      ),
    title: 'Çalışma Alanı Ayarları',
  },
  {
    path: ':id/members',
    loadComponent: () =>
      import('../components/member-management/member-management.component').then(
        (c) => c.MemberManagementComponent
      ),
    title: 'Üye Yönetimi',
  }
];