// src/app/features/auth/services/auth.service.ts
// Bu dosya sadece core auth service'i re-export ediyor

export { AuthService, UserRole } from '../../../core/services/auth.service';
export type { User, LoginResponse, RegisterRequest } from '../../../core/services/auth.service';