// models/auth.model.ts
export enum UserRole {
  ADMIN = 'ADMIN',
  PROJECT_LEAD = 'PROJECT_LEAD',
  DEVELOPER = 'DEVELOPER',
  VIEWER = 'VIEWER'
}

export interface User {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  role: UserRole;
  workspaceId: string;
  createdAt: Date;
  updatedAt?: Date;
  isActive: boolean;
  avatar?: string;
  phone?: string;
  department?: string;
  lastLoginAt?: Date;
  preferences?: UserPreferences;
}

export interface UserPreferences {
  theme: 'light' | 'dark';
  language: 'tr' | 'en';
  notifications: NotificationSettings;
  timezone: string;
}

export interface NotificationSettings {
  email: boolean;
  browser: boolean;
  taskAssigned: boolean;
  taskCompleted: boolean;
  projectUpdates: boolean;
  weeklyReports: boolean;
}

export interface Workspace {
  id: string;
  name: string;
  description?: string;
  createdBy: string;
  createdAt: Date;
  updatedAt?: Date;
  isActive: boolean;
  memberCount: number;
  maxMembers?: number;
  isPublic: boolean;
  settings: WorkspaceSettings;
}

export interface WorkspaceSettings {
  allowPublicProjects: boolean;
  requireApprovalForNewMembers: boolean;
  defaultProjectVisibility: 'public' | 'private';
  workingDays: string[];
  workingHours: {
    start: string;
    end: string;
  };
}

export interface LoginRequest {
  email: string;
  password: string;
  rememberMe?: boolean;
}

export interface LoginResponse {
  user: User;
  token: string;
  refreshToken?: string;
  expiresIn: number;
  permissions: string[];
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
  phone?: string;
  department?: string;
}

export interface ForgotPasswordRequest {
  email: string;
}

export interface ForgotPasswordResponse {
  message: string;
  resetToken?: string; // Gerçek uygulamada kullanılmaz, sademo için
}

export interface ResetPasswordRequest {
  email: string;
  code: string;
  newPassword: string;
}

export interface ResetPasswordResponse {
  message: string;
}

export interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;
}

export interface InviteCode {
  code: string;
  workspaceId: string;
  createdBy: string;
  createdAt: Date;
  expiresAt: Date;
  usedBy?: string;
  usedAt?: Date;
  isActive: boolean;
  maxUses?: number;
  currentUses: number;
}

// Permission sistemi için
export interface Permission {
  id: string;
  name: string;
  description: string;
  module: string; // 'projects', 'tasks', 'users', 'workspace'
  action: string; // 'create', 'read', 'update', 'delete', 'manage'
}

export interface RolePermission {
  role: UserRole;
  permissions: string[];
}

// API Response wrapper'ları
export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  message?: string;
  errors?: string[];
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

// Form validation için
export interface ValidationError {
  field: string;
  message: string;
  code?: string;
}

export interface FormValidationState {
  isValid: boolean;
  errors: ValidationError[];
  touched: string[];
}