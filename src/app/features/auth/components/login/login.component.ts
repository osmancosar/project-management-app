// src/app/features/auth/components/login/login.component.ts
import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { AuthService } from '../../../../core/services/auth.service';
import { NotificationService } from '../../../../core/services/notification.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './login.component.html',
  styleUrl: './login.component.scss'
})
export class LoginComponent implements OnInit {
  loginForm!: FormGroup;
  isLoading = false;
  showPassword = false;

  // Demo kullanıcı hesapları
  demoAccounts = [
    { email: 'admin@projehub.com', password: '123456', role: 'Admin' },
    { email: 'lead@projehub.com', password: '123456', role: 'Project Lead' },
    { email: 'dev@projehub.com', password: '123456', role: 'Developer' },
    { email: 'viewer@projehub.com', password: '123456', role: 'Viewer' }
  ];

  constructor(
    private fb: FormBuilder,
    private authService: AuthService,
    private router: Router,
    private notificationService: NotificationService
  ) {}

  ngOnInit(): void {
    this.initializeForm();
    console.log('🔐 LoginComponent yüklendi!');
    
    // Eğer kullanıcı zaten giriş yapmışsa dashboard'a yönlendir
    if (this.authService.isAuthenticated()) {
      this.router.navigate(['/dashboard']);
    }
  }

  initializeForm(): void {
    this.loginForm = this.fb.group({
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, Validators.minLength(6)]],
      rememberMe: [false]
    });
  }

  onSubmit(): void {
    if (this.loginForm.valid) {
      this.isLoading = true;
      
      const { email, password, rememberMe } = this.loginForm.value;
      
      this.authService.login(email, password, rememberMe).subscribe({
        next: (response: any) => {
          this.notificationService.showSuccess(`Hoşgeldiniz, ${response.user.firstName}!`);
          this.router.navigate(['/dashboard']);
        },
        error: (error: any) => {
          this.notificationService.showError(error.message || 'Giriş başarısız. Lütfen bilgilerinizi kontrol edin.');
          this.isLoading = false;
        }
      });
    } else {
      this.markFormGroupTouched();
    }
  }

  // Demo hesap ile hızlı giriş
  loginWithDemo(demoAccount: any): void {
    this.loginForm.patchValue({
      email: demoAccount.email,
      password: demoAccount.password,
      rememberMe: false
    });
    
    // Formu otomatik olarak submit et
    setTimeout(() => {
      this.onSubmit();
    }, 100);
  }

  togglePasswordVisibility(): void {
    this.showPassword = !this.showPassword;
  }

  navigateToRegister(): void {
    this.router.navigate(['/auth/register']);
  }

  navigateToForgotPassword(): void {
    this.router.navigate(['/auth/forgot-password']);
  }

  // Klavye kısayolları
  onKeyDown(event: KeyboardEvent): void {
    // Enter tuşu ile form submit
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault();
      this.onSubmit();
    }
  }

  private markFormGroupTouched(): void {
    Object.keys(this.loginForm.controls).forEach(key => {
      const control = this.loginForm.get(key);
      control?.markAsTouched();
    });
  }

  isFieldInvalid(fieldName: string): boolean {
    const field = this.loginForm.get(fieldName);
    return !!(field && field.invalid && (field.dirty || field.touched));
  }

  getFieldError(fieldName: string): string {
    const field = this.loginForm.get(fieldName);
    
    if (field?.errors?.['required']) {
      return `${this.getFieldDisplayName(fieldName)} zorunludur.`;
    }
    
    if (field?.errors?.['email']) {
      return 'Geçerli bir e-posta adresi girin.';
    }
    
    if (field?.errors?.['minlength']) {
      return `${this.getFieldDisplayName(fieldName)} en az ${field.errors['minlength'].requiredLength} karakter olmalıdır.`;
    }
    
    return '';
  }

  private getFieldDisplayName(fieldName: string): string {
    const displayNames: { [key: string]: string } = {
      'email': 'E-posta',
      'password': 'Şifre'
    };
    return displayNames[fieldName] || fieldName;
  }

  // Form alanlarına focus olduğunda hata mesajlarını temizle
  onFieldFocus(fieldName: string): void {
    const field = this.loginForm.get(fieldName);
    if (field?.errors) {
      field.markAsUntouched();
    }
  }

  // Email alanına tıklanınca placeholder'ı değiştir
  onEmailFocus(): void {
    const emailInput = document.getElementById('email') as HTMLInputElement;
    if (emailInput && !emailInput.value) {
      emailInput.placeholder = 'Demo için: admin@projehub.com';
    }
  }

  onEmailBlur(): void {
    const emailInput = document.getElementById('email') as HTMLInputElement;
    if (emailInput && !emailInput.value) {
      emailInput.placeholder = 'ornek@sirket.com';
    }
  }
}