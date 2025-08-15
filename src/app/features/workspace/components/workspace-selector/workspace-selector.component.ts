// src/app/features/workspace/components/workspace-selector/workspace-selector.component.ts
import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { WorkspaceService, Workspace, UserRole } from '../../services/workspace.service';
import { AuthService } from '../../../../core/services/auth.service';

@Component({
  selector: 'app-workspace-selector',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './workspace-selector.component.html',
  styleUrls: ['./workspace-selector.component.scss']
})
export class WorkspaceSelectorComponent implements OnInit {
  workspaces: Workspace[] = [];
  currentWorkspace: Workspace | null = null;
  isDropdownOpen = false;
  
  constructor(
    private workspaceService: WorkspaceService,
    private authService: AuthService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.workspaceService.getWorkspaces().subscribe(workspaces => {
      this.workspaces = workspaces;
    });

    this.workspaceService.getCurrentWorkspace().subscribe(workspace => {
      this.currentWorkspace = workspace;
    });
  }

  toggleDropdown(): void {
    this.isDropdownOpen = !this.isDropdownOpen;
  }

  selectWorkspace(workspace: Workspace): void {
    if (workspace.id !== this.currentWorkspace?.id) {
      this.workspaceService.setCurrentWorkspace(workspace.id);
      // Dashboard'a yönlendir
      this.router.navigate(['/dashboard']);
    }
    this.isDropdownOpen = false;
  }

  createNewWorkspace(): void {
    this.router.navigate(['/workspace/create']);
    this.isDropdownOpen = false;
  }

  manageWorkspace(): void {
    if (this.currentWorkspace) {
      this.router.navigate(['/workspace', this.currentWorkspace.id, 'settings']);
    }
    this.isDropdownOpen = false;
  }

  getRoleDisplayName(role: UserRole): string {
    const roleNames: Record<UserRole, string> = {
      'ADMIN': 'Yönetici',
      'PROJECT_LEAD': 'Proje Lideri',
      'DEVELOPER': 'Geliştirici',
      'VIEWER': 'Görüntüleyici'
    };
    return roleNames[role];
  }

  getUserRoleInWorkspace(workspace: Workspace): UserRole | null {
    const currentUser = this.authService.getCurrentUser();
    if (!currentUser) return null;
    
    return this.workspaceService.getUserRole(workspace, currentUser.id);
  }

  canManageWorkspace(workspace: Workspace): boolean {
    const currentUser = this.authService.getCurrentUser();
    if (!currentUser) return false;
    
    return this.workspaceService.canManageWorkspace(workspace, currentUser.id);
  }

  // Workspace logo'su için fallback
  getWorkspaceLogo(workspace: Workspace): string {
    if (workspace.logoUrl) {
      return workspace.logoUrl;
    }
    
    // İlk harflerden avatar oluştur
    const initials = workspace.name
      .split(' ')
      .map(word => word.charAt(0))
      .join('')
      .toUpperCase()
      .substring(0, 2);
    
    return `data:image/svg+xml,${encodeURIComponent(`
      <svg width="40" height="40" viewBox="0 0 40 40" xmlns="http://www.w3.org/2000/svg">
        <rect width="40" height="40" fill="#3b82f6" rx="8"/>
        <text x="20" y="26" font-family="Arial, sans-serif" font-size="14" font-weight="bold" 
              text-anchor="middle" fill="white">${initials}</text>
      </svg>
    `)}`;
  }

  // Click outside to close dropdown
  onDocumentClick(event: Event): void {
    const target = event.target as HTMLElement;
    const dropdown = document.querySelector('.workspace-selector');
    
    if (dropdown && !dropdown.contains(target)) {
      this.isDropdownOpen = false;
    }
  }
}