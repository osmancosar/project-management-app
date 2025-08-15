// src/app/features/auth/components/register/register.component.ts
import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { AuthService, UserRole } from '../../../../core/services/auth.service';
import { NotificationService } from '../../../../core/services/notification.service';
import { WorkspaceService, Workspace } from '../../services/workspace.service';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './register.component.html',
  styleUrl: './register.component.scss'
})
export class RegisterComponent implements OnInit {
  registerForm!: FormGroup;
  isLoading = false;
  showPassword = false;
  showConfirmPassword = false;
  availableWorkspaces: Workspace[] = [];
  userRoles = Object.values(UserRole);
  isCreatingWorkspace = false;

  constructor(
    private fb: FormBuilder,
    private authService: AuthService,
    private workspaceService: WorkspaceService,
    private router: Router,
    private notificationService: NotificationService
  ) {}

  ngOnInit(): void {
    this.initializeForm();
    this.loadAvailableWorkspaces();
    
    if (this.authService.isAuthenticated()) {
      this.router.navigate(['/dashboard']);
    }
  }

  initializeForm(): void {
    this.registerForm = this.fb.group({
      firstName: ['', [Validators.required, Validators.minLength(2)]],
      lastName: ['', [Validators.required, Validators.minLength(2)]],
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, Validators.minLength(6), this.passwordValidator]],
      confirmPassword: ['', [Validators.required]],
      role: [UserRole.DEVELOPER, [Validators.required]],
      workspaceOption: ['existing', [Validators.required]],
      workspaceId: [''],
      newWorkspaceName: [''],
      newWorkspaceDescription: [''],
      inviteCode: [''],
      agreeToTerms: [false, [Validators.requiredTrue]]
    }, { 
      validators: [this.passwordMatchValidator, this.workspaceValidator] 
    });

    this.registerForm.get('workspaceOption')?.valueChanges.subscribe(value => {
      this.updateWorkspaceValidators(value);
    });
  }

  loadAvailableWorkspaces(): void {
    this.availableWorkspaces = this.workspaceService.getPublicWorkspaces();
  }

  updateWorkspaceValidators(option: string): void {
    const workspaceIdControl = this.registerForm.get('workspaceId');
    const newWorkspaceNameControl = this.registerForm.get('newWorkspaceName');
    const inviteCodeControl = this.registerForm.get('inviteCode');

    workspaceIdControl?.clearValidators();
    newWorkspaceNameControl?.clearValidators();
    inviteCodeControl?.clearValidators();

    if (option === 'existing') {
      workspaceIdControl?.setValidators([Validators.required]);
    } else if (option === 'new') {
      newWorkspaceNameControl?.setValidators([Validators.required, Validators.minLength(3)]);
    } else if (option === 'invite') {
      inviteCodeControl?.setValidators([Validators.required, Validators.minLength(8)]);
    }

    workspaceIdControl?.updateValueAndValidity();
    newWorkspaceNameControl?.updateValueAndValidity();
    inviteCodeControl?.updateValueAndValidity();
  }

  onSubmit(): void {
    if (this.registerForm.valid) {
      this.isLoading = true;
      
      const formValue = this.registerForm.value;
      
      this.authService.register({
        firstName: formValue.firstName,
        lastName: formValue.lastName,
        email: formValue.email,
        password: formValue.password,
        role: formValue.role,
        workspaceOption: formValue.workspaceOption,
        workspaceId: formValue.workspaceId,
        newWorkspaceName: formValue.newWorkspaceName,
        newWorkspaceDescription: formValue.newWorkspaceDescription,
        inviteCode: formValue.inviteCode
      }).subscribe({
        next: (response: any) => {
          this.notificationService.showSuccess('Kayıt başarılı! Giriş yapabilirsiniz.');
          this.router.navigate(['/auth/login']);
        },
        error: (error: any) => {
          this.notificationService.showError(error.message || 'Kayıt başarısız. Lütfen bilgilerinizi kontrol edin.');
          this.isLoading = false;
        }
      });
    } else {
      this.markFormGroupTouched();
    }
  }

  togglePasswordVisibility(): void {
    this.showPassword = !this.showPassword;
  }

  toggleConfirmPasswordVisibility(): void {
    this.showConfirmPassword = !this.showConfirmPassword;
  }

  navigateToLogin(): void {
    this.router.navigate(['/auth/login']);
  }

  private passwordValidator(control: any) {
    const password = control.value;
    if (!password) return null;

    const hasNumber = /\d/.test(password);
    const hasUpper = /[A-Z]/.test(password);
    const hasLower = /[a-z]/.test(password);
    
    if (hasNumber && hasUpper && hasLower) {
      return null;
    }
    
    return { 
      passwordStrength: {
        hasNumber,
        hasUpper,
        hasLower
      }
    };
  }

  private passwordMatchValidator(group: FormGroup) {
    const password = group.get('password');
    const confirmPassword = group.get('confirmPassword');
    
    if (!password || !confirmPassword) {
      return null;
    }
    
    return password.value === confirmPassword.value ? null : { passwordMismatch: true };
  }

  private workspaceValidator(group: FormGroup) {
    const workspaceOption = group.get('workspaceOption')?.value;
    const workspaceId = group.get('workspaceId')?.value;
    const newWorkspaceName = group.get('newWorkspaceName')?.value;
    const inviteCode = group.get('inviteCode')?.value;

    if (workspaceOption === 'existing' && !workspaceId) {
      return { workspaceRequired: true };
    }
    
    if (workspaceOption === 'new' && !newWorkspaceName) {
      return { newWorkspaceNameRequired: true };
    }
    
    if (workspaceOption === 'invite' && !inviteCode) {
      return { inviteCodeRequired: true };
    }

    return null;
  }

  private markFormGroupTouched(): void {
    Object.keys(this.registerForm.controls).forEach(key => {
      const control = this.registerForm.get(key);
      control?.markAsTouched();
    });
  }

  isFieldInvalid(fieldName: string): boolean {
    const field = this.registerForm.get(fieldName);
    return !!(field && field.invalid && (field.dirty || field.touched));
  }

  getFieldError(fieldName: string): string {
    const field = this.registerForm.get(fieldName);
    
    if (field?.errors?.['required']) {
      return `${this.getFieldDisplayName(fieldName)} zorunludur.`;
    }
    
    if (field?.errors?.['email']) {
      return 'Geçerli bir e-posta adresi girin.';
    }
    
    if (field?.errors?.['minlength']) {
      const requiredLength = field.errors['minlength'].requiredLength;
      return `${this.getFieldDisplayName(fieldName)} en az ${requiredLength} karakter olmalıdır.`;
    }

    if (fieldName === 'password' && field?.errors?.['passwordStrength']) {
      const errors = field.errors['passwordStrength'];
      const missing = [];
      if (!errors.hasNumber) missing.push('rakam');
      if (!errors.hasUpper) missing.push('büyük harf');
      if (!errors.hasLower) missing.push('küçük harf');
      return `Şifre en az bir ${missing.join(', ')} içermelidir.`;
    }

    if (fieldName === 'confirmPassword' && this.registerForm.errors?.['passwordMismatch']) {
      return 'Şifreler eşleşmiyor.';
    }

    if (field?.errors?.['requiredTrue']) {
      return 'Kullanım şartlarını kabul etmelisiniz.';
    }
    
    return '';
  }

  private getFieldDisplayName(fieldName: string): string {
    const displayNames: { [key: string]: string } = {
      'firstName': 'Ad',
      'lastName': 'Soyad',
      'email': 'E-posta',
      'password': 'Şifre',
      'confirmPassword': 'Şifre Tekrarı',
      'role': 'Rol',
      'workspaceId': 'Çalışma Alanı',
      'newWorkspaceName': 'Çalışma Alanı Adı',
      'inviteCode': 'Davet Kodu'
    };
    return displayNames[fieldName] || fieldName;
  }

  getRoleDisplayName(role: UserRole): string {
    const roleNames = {
      [UserRole.ADMIN]: 'Admin',
      [UserRole.PROJECT_LEAD]: 'Proje Lideri',
      [UserRole.DEVELOPER]: 'Geliştirici',
      [UserRole.VIEWER]: 'Görüntüleyici'
    };
    return roleNames[role];
  }

  getPasswordStrength(): { strength: string; color: string; width: string } {
    const password = this.registerForm.get('password')?.value || '';
    
    if (password.length === 0) {
      return { strength: '', color: '', width: '0%' };
    }

    let score = 0;
    if (password.length >= 6) score++;
    if (password.length >= 8) score++;
    if (/\d/.test(password)) score++;
    if (/[A-Z]/.test(password)) score++;
    if (/[a-z]/.test(password)) score++;
    if (/[^A-Za-z\d]/.test(password)) score++;

    if (score <= 2) {
      return { strength: 'Zayıf', color: '#e74c3c', width: '33%' };
    } else if (score <= 4) {
      return { strength: 'Orta', color: '#f39c12', width: '66%' };
    } else {
      return { strength: 'Güçlü', color: '#27ae60', width: '100%' };
    }
  }
}