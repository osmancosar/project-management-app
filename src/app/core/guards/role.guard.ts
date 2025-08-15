// src/app/core/guards/role.guard.ts
import { Injectable } from '@angular/core';
import { CanActivate, ActivatedRouteSnapshot, Router, UrlTree } from '@angular/router';
import { Observable } from 'rxjs';
import { AuthService, UserRole } from '../services/auth.service';

@Injectable({
  providedIn: 'root'
})
export class RoleGuard implements CanActivate {

  constructor(
    private authService: AuthService,
    private router: Router
  ) {}

  canActivate(
    route: ActivatedRouteSnapshot
  ): Observable<boolean | UrlTree> | Promise<boolean | UrlTree> | boolean | UrlTree {
    
    const currentUser = this.authService.getCurrentUser();
    
    if (!currentUser) {
      return this.router.createUrlTree(['/auth/login']);
    }

    // Route data'dan required roles'ları al
    const requiredRoles: UserRole[] = route.data['roles'] || [];
    
    if (requiredRoles.length === 0) {
      return true; // Rol gereksinimi yok
    }

    // Kullanıcının rolü required roles'lar arasında mı?
    const hasRole = requiredRoles.includes(currentUser.role);
    
    if (hasRole) {
      return true;
    } else {
      // Yetkisiz erişim - dashboard'a yönlendir
      return this.router.createUrlTree(['/dashboard']);
    }
  }
}