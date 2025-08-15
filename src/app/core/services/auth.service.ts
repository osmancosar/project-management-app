// src/app/core/services/auth.service.ts
import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable, of, throwError } from 'rxjs';
import { delay, map } from 'rxjs/operators';

// Enum'ları buraya tanımlayalım
export enum UserRole {
  ADMIN = 'ADMIN',
  PROJECT_LEAD = 'PROJECT_LEAD',
  DEVELOPER = 'DEVELOPER',
  VIEWER = 'VIEWER'
}

// Interface'leri buraya tanımlayalım
export interface User {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  role: UserRole;
  workspaceId: string;
  createdAt: Date;
  isActive: boolean;
  avatar?: string;
}

export interface LoginResponse {
  user: User;
  token: string;
  expiresIn: number;
}

export interface RegisterRequest {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
  role: UserRole;
  workspaceOption: 'existing' | 'new' | 'invite';
  workspaceId?: string;
  newWorkspaceName?: string;
  newWorkspaceDescription?: string;
  inviteCode?: string;
}

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private currentUserSubject = new BehaviorSubject<User | null>(null);
  public currentUser$ = this.currentUserSubject.asObservable();
  private readonly STORAGE_KEY = 'projehub_auth';
  private readonly USERS_KEY = 'projehub_users';

  // Demo kullanıcıları
  private demoUsers: User[] = [
    {
      id: '1',
      email: 'admin@projehub.com',
      firstName: 'Admin',
      lastName: 'User',
      role: UserRole.ADMIN,
      workspaceId: 'workspace-1',
      createdAt: new Date(),
      isActive: true,
      avatar: 'https://ui-avatars.com/api/?name=Admin+User&background=667eea&color=fff'
    },
    {
      id: '2',
      email: 'lead@projehub.com',
      firstName: 'Project',
      lastName: 'Lead',
      role: UserRole.PROJECT_LEAD,
      workspaceId: 'workspace-1',
      createdAt: new Date(),
      isActive: true,
      avatar: 'https://ui-avatars.com/api/?name=Project+Lead&background=764ba2&color=fff'
    },
    {
      id: '3',
      email: 'dev@projehub.com',
      firstName: 'Developer',
      lastName: 'User',
      role: UserRole.DEVELOPER,
      workspaceId: 'workspace-1',
      createdAt: new Date(),
      isActive: true,
      avatar: 'https://ui-avatars.com/api/?name=Developer+User&background=2ecc71&color=fff'
    },
    {
      id: '4',
      email: 'viewer@projehub.com',
      firstName: 'Viewer',
      lastName: 'User',
      role: UserRole.VIEWER,
      workspaceId: 'workspace-1',
      createdAt: new Date(),
      isActive: true,
      avatar: 'https://ui-avatars.com/api/?name=Viewer+User&background=95a5a6&color=fff'
    }
  ];

  constructor() {
    this.initializeDemoUsers();
    this.loadCurrentUser();
  }

  private initializeDemoUsers(): void {
    const existingUsers = localStorage.getItem(this.USERS_KEY);
    if (!existingUsers) {
      localStorage.setItem(this.USERS_KEY, JSON.stringify(this.demoUsers));
    }
  }

  private loadCurrentUser(): void {
    const authData = localStorage.getItem(this.STORAGE_KEY);
    if (authData) {
      try {
        const parsed = JSON.parse(authData);
        if (parsed.user && parsed.token) {
          this.currentUserSubject.next(parsed.user);
        }
      } catch (error) {
        this.logout();
      }
    }
  }

  login(email: string, password: string, rememberMe: boolean = false): Observable<LoginResponse> {
    return of(null).pipe(
      delay(1000), // Gerçek API çağrısını simüle et
      map(() => {
        const users = this.getStoredUsers();
        const user = users.find(u => u.email.toLowerCase() === email.toLowerCase());
        
        if (!user) {
          throw new Error('Kullanıcı bulunamadı.');
        }

        if (!user.isActive) {
          throw new Error('Hesabınız devre dışı bırakılmış.');
        }

        // Demo şifresi: 123456
        if (password !== '123456') {
          throw new Error('Yanlış şifre.');
        }

        const token = this.generateToken(user);
        const response: LoginResponse = {
          user,
          token,
          expiresIn: rememberMe ? 30 * 24 * 60 * 60 : 24 * 60 * 60 // 30 gün veya 1 gün
        };

        // Auth bilgilerini kaydet
        const authData = {
          user,
          token,
          rememberMe,
          loginTime: new Date().toISOString()
        };

        localStorage.setItem(this.STORAGE_KEY, JSON.stringify(authData));
        this.currentUserSubject.next(user);

        return response;
      })
    );
  }

  register(registerData: RegisterRequest): Observable<User> {
    return of(null).pipe(
      delay(1500),
      map(() => {
        const users = this.getStoredUsers();
        
        // Email kontrolü
        if (users.find(u => u.email.toLowerCase() === registerData.email.toLowerCase())) {
          throw new Error('Bu e-posta adresi zaten kullanılıyor.');
        }

        // Yeni kullanıcı oluştur
        const newUser: User = {
          id: this.generateId(),
          email: registerData.email,
          firstName: registerData.firstName,
          lastName: registerData.lastName,
          role: registerData.role,
          workspaceId: this.determineWorkspaceId(registerData),
          createdAt: new Date(),
          isActive: true,
          avatar: `https://ui-avatars.com/api/?name=${registerData.firstName}+${registerData.lastName}&background=667eea&color=fff`
        };

        users.push(newUser);
        localStorage.setItem(this.USERS_KEY, JSON.stringify(users));

        return newUser;
      })
    );
  }

  logout(): void {
    localStorage.removeItem(this.STORAGE_KEY);
    this.currentUserSubject.next(null);
  }

  isAuthenticated(): boolean {
    const authData = localStorage.getItem(this.STORAGE_KEY);
    if (!authData) return false;

    try {
      const parsed = JSON.parse(authData);
      return !!(parsed.user && parsed.token);
    } catch {
      return false;
    }
  }

  getCurrentUser(): User | null {
    return this.currentUserSubject.value;
  }

  hasRole(roles: UserRole[]): boolean {
    const user = this.getCurrentUser();
    return user ? roles.includes(user.role) : false;
  }

  forgotPassword(email: string): Observable<{ message: string }> {
    return of(null).pipe(
      delay(1000),
      map(() => {
        const users = this.getStoredUsers();
        const user = users.find(u => u.email.toLowerCase() === email.toLowerCase());
        
        if (!user) {
          throw new Error('Bu e-posta adresi ile kayıtlı kullanıcı bulunamadı.');
        }

        // Demo için reset kodu oluştur
        const resetCode = this.generateResetCode();
        
        // Reset kodunu localStorage'a kaydet
        const resetData = {
          email: user.email,
          code: resetCode,
          expiresAt: new Date(Date.now() + 15 * 60 * 1000).toISOString() // 15 dakika
        };

        let resetCodes = JSON.parse(localStorage.getItem('reset_codes') || '[]');
        resetCodes = resetCodes.filter((r: any) => r.email !== email); // Eski kodları temizle
        resetCodes.push(resetData);
        localStorage.setItem('reset_codes', JSON.stringify(resetCodes));

        return {
          message: `Şifre sıfırlama kodu e-posta adresinize gönderildi. Demo kod: ${resetCode}`
        };
      })
    );
  }

  resetPassword(email: string, code: string, newPassword: string): Observable<{ message: string }> {
    return of(null).pipe(
      delay(1000),
      map(() => {
        const resetCodes = JSON.parse(localStorage.getItem('reset_codes') || '[]');
        const resetData = resetCodes.find((r: any) => r.email === email && r.code === code);
        
        if (!resetData) {
          throw new Error('Geçersiz veya süresi dolmuş kod.');
        }

        if (new Date() > new Date(resetData.expiresAt)) {
          throw new Error('Kod süresi dolmuş. Yeni kod talep edin.');
        }

        // Kullanılan kodu temizle
        const updatedCodes = resetCodes.filter((r: any) => !(r.email === email && r.code === code));
        localStorage.setItem('reset_codes', JSON.stringify(updatedCodes));

        return {
          message: 'Şifreniz başarıyla güncellendi. Yeni şifrenizle giriş yapabilirsiniz.'
        };
      })
    );
  }

  private getStoredUsers(): User[] {
    const users = localStorage.getItem(this.USERS_KEY);
    return users ? JSON.parse(users) : [...this.demoUsers];
  }

  private generateToken(user: User): string {
    return btoa(JSON.stringify({
      userId: user.id,
      email: user.email,
      role: user.role,
      timestamp: Date.now()
    }));
  }

  private generateId(): string {
    return 'user_' + Math.random().toString(36).substr(2, 9);
  }

  private generateResetCode(): string {
    return Math.floor(100000 + Math.random() * 900000).toString();
  }

  private determineWorkspaceId(registerData: RegisterRequest): string {
    if (registerData.workspaceOption === 'existing' && registerData.workspaceId) {
      return registerData.workspaceId;
    } else if (registerData.workspaceOption === 'new') {
      return this.generateId(); // Yeni workspace ID'si oluştur
    } else if (registerData.workspaceOption === 'invite') {
      return 'workspace-1'; // Demo için
    }
    
    return 'workspace-1'; // Varsayılan workspace
  }

  updateProfile(updates: Partial<User>): Observable<User> {
    return of(null).pipe(
      delay(500),
      map(() => {
        const currentUser = this.getCurrentUser();
        if (!currentUser) {
          throw new Error('Kullanıcı oturumu bulunamadı.');
        }

        const updatedUser = { ...currentUser, ...updates };
        
        // localStorage'daki kullanıcıları güncelle
        const users = this.getStoredUsers();
        const userIndex = users.findIndex(u => u.id === currentUser.id);
        if (userIndex !== -1) {
          users[userIndex] = updatedUser;
          localStorage.setItem(this.USERS_KEY, JSON.stringify(users));
        }

        // Mevcut auth bilgilerini güncelle
        const authData = JSON.parse(localStorage.getItem(this.STORAGE_KEY) || '{}');
        authData.user = updatedUser;
        localStorage.setItem(this.STORAGE_KEY, JSON.stringify(authData));

        this.currentUserSubject.next(updatedUser);
        return updatedUser;
      })
    );
  }
}