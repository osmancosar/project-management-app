// src/app/core/services/workspace.service.ts
import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { AuthService } from '../../../core/services/auth.service';

export type UserRole = 'ADMIN' | 'PROJECT_LEAD' | 'DEVELOPER' | 'VIEWER';

export interface WorkspaceMember {
  userId: string;
  email: string;
  firstName: string;
  lastName: string;
  role: UserRole;
  joinedAt: Date;
  isActive: boolean;
  avatar?: string;
}

export interface Workspace {
  id: string;
  name: string;
  description: string;
  slug: string; // URL-friendly name
  logoUrl?: string;
  createdAt: Date;
  updatedAt: Date;
  ownerId: string;
  settings: {
    isPublic: boolean;
    allowInvites: boolean;
    defaultRole: UserRole;
    maxMembers?: number;
  };
  members: WorkspaceMember[];
  stats: {
    totalProjects: number;
    totalTasks: number;
    totalMembers: number;
    activeProjects: number;
  };
}

export interface WorkspaceInvite {
  id: string;
  workspaceId: string;
  email: string;
  role: UserRole;
  invitedBy: string;
  invitedAt: Date;
  expiresAt: Date;
  isUsed: boolean;
  token: string;
}

@Injectable({
  providedIn: 'root'
})
export class WorkspaceService {
  private workspacesSubject = new BehaviorSubject<Workspace[]>([]);
  private currentWorkspaceSubject = new BehaviorSubject<Workspace | null>(null);
  private invitesSubject = new BehaviorSubject<WorkspaceInvite[]>([]);

  workspaces$ = this.workspacesSubject.asObservable();
  currentWorkspace$ = this.currentWorkspaceSubject.asObservable();
  invites$ = this.invitesSubject.asObservable();

  constructor(private authService: AuthService) {
    this.loadWorkspaces();
    this.loadInvites();
    this.autoSelectWorkspace();
  }

  private loadWorkspaces(): void {
    const savedWorkspaces = localStorage.getItem('workspaces');
    if (savedWorkspaces) {
      try {
        const workspaces = JSON.parse(savedWorkspaces).map((w: any) => ({
          ...w,
          createdAt: new Date(w.createdAt),
          updatedAt: new Date(w.updatedAt),
          members: w.members.map((m: any) => ({
            ...m,
            joinedAt: new Date(m.joinedAt)
          }))
        }));
        this.workspacesSubject.next(workspaces);
      } catch (error) {
        console.error('Workspace verileri yüklenirken hata:', error);
        this.createDefaultWorkspaces();
      }
    } else {
      this.createDefaultWorkspaces();
    }
  }

  private loadInvites(): void {
    const savedInvites = localStorage.getItem('workspace_invites');
    if (savedInvites) {
      try {
        const invites = JSON.parse(savedInvites).map((i: any) => ({
          ...i,
          invitedAt: new Date(i.invitedAt),
          expiresAt: new Date(i.expiresAt)
        }));
        this.invitesSubject.next(invites);
      } catch (error) {
        console.error('Davet verileri yüklenirken hata:', error);
        this.invitesSubject.next([]);
      }
    }
  }

  private createDefaultWorkspaces(): void {
    const currentUser = this.authService.getCurrentUser();
    if (!currentUser) return;

    const defaultWorkspace: Workspace = {
      id: this.generateId(),
      name: 'Kişisel Çalışma Alanı',
      description: 'Kişisel projeleriniz için varsayılan çalışma alanı',
      slug: 'personal-workspace',
      createdAt: new Date(),
      updatedAt: new Date(),
      ownerId: currentUser.id,
      settings: {
        isPublic: false,
        allowInvites: true,
        defaultRole: 'DEVELOPER',
        maxMembers: 50
      },
      members: [{
        userId: currentUser.id,
        email: currentUser.email,
        firstName: currentUser.firstName,
        lastName: currentUser.lastName,
        role: 'ADMIN',
        joinedAt: new Date(),
        isActive: true
      }],
      stats: {
        totalProjects: 0,
        totalTasks: 0,
        totalMembers: 1,
        activeProjects: 0
      }
    };

    // Demo workspace
    const demoWorkspace: Workspace = {
      id: this.generateId(),
      name: 'Demo Şirketi',
      description: 'Örnek projeler ve görevler için demo çalışma alanı',
      slug: 'demo-company',
      createdAt: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000), // 30 gün önce
      updatedAt: new Date(),
      ownerId: currentUser.id,
      settings: {
        isPublic: false,
        allowInvites: true,
        defaultRole: 'DEVELOPER',
        maxMembers: 100
      },
      members: [
        {
          userId: currentUser.id,
          email: currentUser.email,
          firstName: currentUser.firstName,
          lastName: currentUser.lastName,
          role: 'ADMIN',
          joinedAt: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000),
          isActive: true
        },
        {
          userId: 'demo-user-1',
          email: 'ahmet.yilmaz@demo.com',
          firstName: 'Ahmet',
          lastName: 'Yılmaz',
          role: 'PROJECT_LEAD',
          joinedAt: new Date(Date.now() - 25 * 24 * 60 * 60 * 1000),
          isActive: true,
          avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=60&h=60&fit=crop&crop=face'
        },
        {
          userId: 'demo-user-2',
          email: 'ayse.kaya@demo.com',
          firstName: 'Ayşe',
          lastName: 'Kaya',
          role: 'DEVELOPER',
          joinedAt: new Date(Date.now() - 20 * 24 * 60 * 60 * 1000),
          isActive: true,
          avatar: 'https://images.unsplash.com/photo-1494790108755-2616b612b601?w=60&h=60&fit=crop&crop=face'
        },
        {
          userId: 'demo-user-3',
          email: 'mehmet.demir@demo.com',
          firstName: 'Mehmet',
          lastName: 'Demir',
          role: 'DEVELOPER',
          joinedAt: new Date(Date.now() - 15 * 24 * 60 * 60 * 1000),
          isActive: true,
          avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=60&h=60&fit=crop&crop=face'
        }
      ],
      stats: {
        totalProjects: 3,
        totalTasks: 24,
        totalMembers: 4,
        activeProjects: 2
      }
    };

    const workspaces = [defaultWorkspace, demoWorkspace];
    this.workspacesSubject.next(workspaces);
    this.saveWorkspaces();
  }

  private autoSelectWorkspace(): void {
    const savedCurrentWorkspace = localStorage.getItem('current_workspace_id');
    if (savedCurrentWorkspace) {
      const workspace = this.workspacesSubject.value.find(w => w.id === savedCurrentWorkspace);
      if (workspace) {
        this.currentWorkspaceSubject.next(workspace);
        return;
      }
    }

    // İlk workspace'i seç
    const workspaces = this.workspacesSubject.value;
    if (workspaces.length > 0) {
      this.setCurrentWorkspace(workspaces[0].id);
    }
  }

  private saveWorkspaces(): void {
    localStorage.setItem('workspaces', JSON.stringify(this.workspacesSubject.value));
  }

  private saveInvites(): void {
    localStorage.setItem('workspace_invites', JSON.stringify(this.invitesSubject.value));
  }

  // Public Methods
  getWorkspaces(): Observable<Workspace[]> {
    return this.workspaces$;
  }

  getCurrentWorkspace(): Observable<Workspace | null> {
    return this.currentWorkspace$;
  }

  getCurrentWorkspaceValue(): Workspace | null {
    return this.currentWorkspaceSubject.value;
  }

  setCurrentWorkspace(workspaceId: string): boolean {
    const workspace = this.workspacesSubject.value.find(w => w.id === workspaceId);
    if (workspace) {
      // Kullanıcının bu workspace'e erişimi var mı kontrol et
      const currentUser = this.authService.getCurrentUser();
      if (currentUser && this.hasWorkspaceAccess(workspace, currentUser.id)) {
        this.currentWorkspaceSubject.next(workspace);
        localStorage.setItem('current_workspace_id', workspaceId);
        return true;
      }
    }
    return false;
  }

  createWorkspace(data: {
    name: string;
    description: string;
    slug: string;
    isPublic?: boolean;
    allowInvites?: boolean;
    defaultRole?: UserRole;
    maxMembers?: number;
  }): Workspace | null {
    const currentUser = this.authService.getCurrentUser();
    if (!currentUser) return null;

    // Slug benzersizlik kontrolü
    const existingWorkspace = this.workspacesSubject.value.find(w => w.slug === data.slug);
    if (existingWorkspace) {
      throw new Error('Bu URL adı zaten kullanılıyor');
    }

    const newWorkspace: Workspace = {
      id: this.generateId(),
      name: data.name,
      description: data.description,
      slug: data.slug,
      createdAt: new Date(),
      updatedAt: new Date(),
      ownerId: currentUser.id,
      settings: {
        isPublic: data.isPublic ?? false,
        allowInvites: data.allowInvites ?? true,
        defaultRole: data.defaultRole ?? 'DEVELOPER',
        maxMembers: data.maxMembers
      },
      members: [{
        userId: currentUser.id,
        email: currentUser.email,
        firstName: currentUser.firstName,
        lastName: currentUser.lastName,
        role: 'ADMIN',
        joinedAt: new Date(),
        isActive: true
      }],
      stats: {
        totalProjects: 0,
        totalTasks: 0,
        totalMembers: 1,
        activeProjects: 0
      }
    };

    const workspaces = [...this.workspacesSubject.value, newWorkspace];
    this.workspacesSubject.next(workspaces);
    this.saveWorkspaces();

    return newWorkspace;
  }

  updateWorkspace(workspaceId: string, updates: Partial<Workspace>): boolean {
    const workspaces = this.workspacesSubject.value;
    const index = workspaces.findIndex(w => w.id === workspaceId);
    
    if (index === -1) return false;

    // Yetki kontrolü
    const currentUser = this.authService.getCurrentUser();
    if (!currentUser || !this.canManageWorkspace(workspaces[index], currentUser.id)) {
      return false;
    }

    workspaces[index] = {
      ...workspaces[index],
      ...updates,
      updatedAt: new Date()
    };

    this.workspacesSubject.next([...workspaces]);
    this.saveWorkspaces();

    // Eğer current workspace güncellendiyse onu da güncelle
    const currentWorkspace = this.currentWorkspaceSubject.value;
    if (currentWorkspace && currentWorkspace.id === workspaceId) {
      this.currentWorkspaceSubject.next(workspaces[index]);
    }

    return true;
  }

  deleteWorkspace(workspaceId: string): boolean {
    const currentUser = this.authService.getCurrentUser();
    if (!currentUser) return false;

    const workspace = this.workspacesSubject.value.find(w => w.id === workspaceId);
    if (!workspace || workspace.ownerId !== currentUser.id) {
      return false;
    }

    const workspaces = this.workspacesSubject.value.filter(w => w.id !== workspaceId);
    this.workspacesSubject.next(workspaces);
    this.saveWorkspaces();

    // Eğer silinen workspace current workspace ise başka birini seç
    const currentWorkspace = this.currentWorkspaceSubject.value;
    if (currentWorkspace && currentWorkspace.id === workspaceId) {
      if (workspaces.length > 0) {
        this.setCurrentWorkspace(workspaces[0].id);
      } else {
        this.currentWorkspaceSubject.next(null);
        localStorage.removeItem('current_workspace_id');
      }
    }

    return true;
  }

  inviteMember(workspaceId: string, email: string, role: UserRole): WorkspaceInvite | null {
    const currentUser = this.authService.getCurrentUser();
    if (!currentUser) return null;

    const workspace = this.workspacesSubject.value.find(w => w.id === workspaceId);
    if (!workspace || !this.canManageWorkspace(workspace, currentUser.id)) {
      return null;
    }

    // Zaten üye mi kontrol et
    const existingMember = workspace.members.find(m => m.email === email);
    if (existingMember) {
      throw new Error('Bu kullanıcı zaten workspace üyesi');
    }

    // Aktif davet var mı kontrol et
    const existingInvite = this.invitesSubject.value.find(
      i => i.workspaceId === workspaceId && i.email === email && !i.isUsed
    );
    if (existingInvite) {
      throw new Error('Bu kullanıcıya zaten davet gönderilmiş');
    }

    const invite: WorkspaceInvite = {
      id: this.generateId(),
      workspaceId,
      email,
      role,
      invitedBy: currentUser.id,
      invitedAt: new Date(),
      expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 gün
      isUsed: false,
      token: this.generateInviteToken()
    };

    const invites = [...this.invitesSubject.value, invite];
    this.invitesSubject.next(invites);
    this.saveInvites();

    return invite;
  }

  acceptInvite(token: string): boolean {
    const invite = this.invitesSubject.value.find(i => i.token === token && !i.isUsed);
    if (!invite || invite.expiresAt < new Date()) {
      return false;
    }

    const currentUser = this.authService.getCurrentUser();
    if (!currentUser || currentUser.email !== invite.email) {
      return false;
    }

    // Workspace'e üye ekle
    const success = this.addMemberToWorkspace(invite.workspaceId, {
      userId: currentUser.id,
      email: currentUser.email,
      firstName: currentUser.firstName,
      lastName: currentUser.lastName,
      role: invite.role,
      joinedAt: new Date(),
      isActive: true
    });

    if (success) {
      // Daveti kullanılmış olarak işaretle
      const invites = this.invitesSubject.value.map(i => 
        i.id === invite.id ? { ...i, isUsed: true } : i
      );
      this.invitesSubject.next(invites);
      this.saveInvites();
    }

    return success;
  }

  addMemberToWorkspace(workspaceId: string, member: WorkspaceMember): boolean {
    const workspaces = this.workspacesSubject.value;
    const index = workspaces.findIndex(w => w.id === workspaceId);
    
    if (index === -1) return false;

    // Zaten üye mi kontrol et
    const existingMember = workspaces[index].members.find(m => m.userId === member.userId);
    if (existingMember) return false;

    workspaces[index].members.push(member);
    workspaces[index].stats.totalMembers++;
    workspaces[index].updatedAt = new Date();

    this.workspacesSubject.next([...workspaces]);
    this.saveWorkspaces();

    return true;
  }

  removeMemberFromWorkspace(workspaceId: string, userId: string): boolean {
    const currentUser = this.authService.getCurrentUser();
    if (!currentUser) return false;

    const workspaces = this.workspacesSubject.value;
    const index = workspaces.findIndex(w => w.id === workspaceId);
    
    if (index === -1) return false;

    const workspace = workspaces[index];
    
    // Owner kendini çıkaramaz
    if (workspace.ownerId === userId) return false;

    // Yetki kontrolü
    if (!this.canManageWorkspace(workspace, currentUser.id)) return false;

    workspace.members = workspace.members.filter(m => m.userId !== userId);
    workspace.stats.totalMembers--;
    workspace.updatedAt = new Date();

    this.workspacesSubject.next([...workspaces]);
    this.saveWorkspaces();

    return true;
  }

  updateMemberRole(workspaceId: string, userId: string, newRole: UserRole): boolean {
    const currentUser = this.authService.getCurrentUser();
    if (!currentUser) return false;

    const workspaces = this.workspacesSubject.value;
    const index = workspaces.findIndex(w => w.id === workspaceId);
    
    if (index === -1) return false;

    const workspace = workspaces[index];
    
    // Owner'ın rolü değiştirilemez
    if (workspace.ownerId === userId) return false;

    // Yetki kontrolü
    if (!this.canManageWorkspace(workspace, currentUser.id)) return false;

    const member = workspace.members.find(m => m.userId === userId);
    if (!member) return false;

    member.role = newRole;
    workspace.updatedAt = new Date();

    this.workspacesSubject.next([...workspaces]);
    this.saveWorkspaces();

    return true;
  }

  // Helper Methods
  hasWorkspaceAccess(workspace: Workspace, userId: string): boolean {
    return workspace.members.some(m => m.userId === userId && m.isActive);
  }

  canManageWorkspace(workspace: Workspace, userId: string): boolean {
    if (workspace.ownerId === userId) return true;
    
    const member = workspace.members.find(m => m.userId === userId);
    return member?.role === 'ADMIN' || member?.role === 'PROJECT_LEAD';
  }

  getUserRole(workspace: Workspace, userId: string): UserRole | null {
    const member = workspace.members.find(m => m.userId === userId);
    return member?.role || null;
  }

  generateSlugFromName(name: string): string {
    return name
      .toLowerCase()
      .replace(/[^a-z0-9\s-]/g, '') // Sadece harf, rakam, boşluk ve tire
      .replace(/\s+/g, '-') // Boşlukları tire ile değiştir
      .replace(/-+/g, '-') // Çoklu tireleri tek tire yap
      .trim()
      .substring(0, 50); // Max 50 karakter
  }

  private generateId(): string {
    return 'ws_' + Date.now().toString(36) + Math.random().toString(36).substr(2);
  }

  private generateInviteToken(): string {
    return 'inv_' + Date.now().toString(36) + Math.random().toString(36).substr(2, 8);
  }
}