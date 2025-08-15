// src/app/features/auth/services/workspace.service.ts
import { Injectable } from '@angular/core';
import { Observable, of } from 'rxjs';
import { delay, map } from 'rxjs/operators';

export interface Workspace {
  id: string;
  name: string;
  description?: string;
  createdBy: string;
  createdAt: Date;
  isActive: boolean;
  memberCount: number;
  maxMembers?: number;
  isPublic: boolean;
}

@Injectable({
  providedIn: 'root'
})
export class WorkspaceService {
  private readonly WORKSPACES_KEY = 'projehub_workspaces';

  // Demo workspace'ler
  private demoWorkspaces: Workspace[] = [
    {
      id: 'workspace-1',
      name: 'Ana Workspace',
      description: 'Varsayılan çalışma alanı',
      createdBy: '1',
      createdAt: new Date(),
      isActive: true,
      memberCount: 15,
      maxMembers: 50,
      isPublic: true
    },
    {
      id: 'workspace-2',
      name: 'Teknoloji Ekibi',
      description: 'Yazılım geliştirme projeleri',
      createdBy: '2',
      createdAt: new Date(),
      isActive: true,
      memberCount: 8,
      maxMembers: 25,
      isPublic: true
    },
    {
      id: 'workspace-3',
      name: 'Pazarlama Departmanı',
      description: 'Pazarlama ve tanıtım projeleri',
      createdBy: '1',
      createdAt: new Date(),
      isActive: true,
      memberCount: 12,
      maxMembers: 30,
      isPublic: false
    }
  ];

  constructor() {
    this.initializeDemoWorkspaces();
  }

  private initializeDemoWorkspaces(): void {
    const existingWorkspaces = localStorage.getItem(this.WORKSPACES_KEY);
    if (!existingWorkspaces) {
      localStorage.setItem(this.WORKSPACES_KEY, JSON.stringify(this.demoWorkspaces));
    }
  }

  getPublicWorkspaces(): Workspace[] {
    const workspaces = this.getStoredWorkspaces();
    return workspaces.filter((w: Workspace) => w.isPublic && w.isActive);
  }

  getAllWorkspaces(): Observable<Workspace[]> {
    return of(null).pipe(
      delay(500),
      map(() => {
        return this.getStoredWorkspaces();
      })
    );
  }

  getWorkspaceById(id: string): Observable<Workspace | null> {
    return of(null).pipe(
      delay(300),
      map(() => {
        const workspaces = this.getStoredWorkspaces();
        return workspaces.find((w: Workspace) => w.id === id) || null;
      })
    );
  }

  createWorkspace(workspaceData: Partial<Workspace>): Observable<Workspace> {
    return of(null).pipe(
      delay(1000),
      map(() => {
        const workspaces = this.getStoredWorkspaces();
        
        const newWorkspace: Workspace = {
          id: this.generateId(),
          name: workspaceData.name || 'Yeni Workspace',
          description: workspaceData.description,
          createdBy: workspaceData.createdBy || '1',
          createdAt: new Date(),
          isActive: true,
          memberCount: 1,
          maxMembers: workspaceData.maxMembers || 50,
          isPublic: workspaceData.isPublic || false
        };

        workspaces.push(newWorkspace);
        localStorage.setItem(this.WORKSPACES_KEY, JSON.stringify(workspaces));

        return newWorkspace;
      })
    );
  }

  validateInviteCode(code: string): Observable<{ valid: boolean; workspaceId?: string }> {
    return of(null).pipe(
      delay(800),
      map(() => {
        // Demo için basit validasyon
        const validCodes: { [key: string]: string } = {
          'DEMO123': 'workspace-1',
          'TECH456': 'workspace-2',
          'MARKET789': 'workspace-3'
        };

        const workspaceId = validCodes[code.toUpperCase()];
        
        if (workspaceId) {
          return { valid: true, workspaceId };
        } else {
          return { valid: false };
        }
      })
    );
  }

  private getStoredWorkspaces(): Workspace[] {
    const workspaces = localStorage.getItem(this.WORKSPACES_KEY);
    return workspaces ? JSON.parse(workspaces) : [...this.demoWorkspaces];
  }

  private generateId(): string {
    return 'workspace_' + Math.random().toString(36).substr(2, 9);
  }
}