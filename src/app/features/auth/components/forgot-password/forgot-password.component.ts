// src/app/features/auth/components/forgot-password/forgot-password.component.ts
import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { AuthService } from '../../../../core/services/auth.service';
import { NotificationService } from '../../../../core/services/notification.service';

@Component({
  selector: 'app-forgot-password',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './forgot-password.component.html',
  styleUrl: './forgot-password.component.scss'
})
export class ForgotPasswordComponent implements OnInit {
  emailForm!: FormGroup;
  resetForm!: FormGroup;
  isLoading = false;
  step: 'email' | 'code' | 'success' = 'email';
  email = '';
  showNewPassword = false;
  showConfirmPassword = false;
  countdown = 0;
  canResend = true;

  constructor(
    private fb: FormBuilder,
    private authService: AuthService,
    private router: Router,
    private notificationService: NotificationService
  ) {}

  ngOnInit(): void {
    this.initializeForms();
  }

  initializeForms(): void {
    this.emailForm = this.fb.group({
      email: ['', [Validators.required, Validators.email]]
    });

    this.resetForm = this.fb.group({
      code: ['', [Validators.required, Validators.minLength(6), Validators.maxLength(6)]],
      newPassword: ['', [Validators.required, Validators.minLength(6), this.passwordValidator]],
      confirmPassword: ['', [Validators.required]]
    }, { validators: this.passwordMatchValidator });
  }

  onSendCode(): void {
    if (this.emailForm.valid) {
      this.isLoading = true;
      this.email = this.emailForm.value.email;

      this.authService.forgotPassword(this.email).subscribe({
        next: (response: any) => {
          this.notificationService.showSuccess(response.message);
          this.step = 'code';
          this.isLoading = false;
          this.startCountdown();
        },
        error: (error: any) => {
          this.notificationService.showError(error.message || 'Kod gönderilirken bir hata oluştu.');
          this.isLoading = false;
        }
      });
    } else {
      this.markFormGroupTouched(this.emailForm);
    }
  }

  onResetPassword(): void {
    if (this.resetForm.valid) {
      this.isLoading = true;
      const { code, newPassword } = this.resetForm.value;

      this.authService.resetPassword(this.email, code, newPassword).subscribe({
        next: (response: any) => {
          this.notificationService.showSuccess(response.message);
          this.step = 'success';
          this.isLoading = false;
        },
        error: (error: any) => {
          this.notificationService.showError(error.message || 'Şifre sıfırlama başarısız.');
          this.isLoading = false;
        }
      });
    } else {
      this.markFormGroupTouched(this.resetForm);
    }
  }

  onResendCode(): void {
    if (this.canResend) {
      this.isLoading = true;
      this.authService.forgotPassword(this.email).subscribe({
        next: (response: any) => {
          this.notificationService.showSuccess('Yeni kod gönderildi.');
          this.isLoading = false;
          this.startCountdown();
        },
        error: (error: any) => {
          this.notificationService.showError(error.message || 'Kod gönderilirken bir hata oluştu.');
          this.isLoading = false;
        }
      });
    }
  }

  navigateToLogin(): void {
    this.router.navigate(['/auth/login']);
  }

  goBackToEmail(): void {
    this.step = 'email';
    this.resetForm.reset();
  }

  togglePasswordVisibility(field: 'new' | 'confirm'): void {
    if (field === 'new') {
      this.showNewPassword = !this.showNewPassword;
    } else {
      this.showConfirmPassword = !this.showConfirmPassword;
    }
  }

  private startCountdown(): void {
    this.canResend = false;
    this.countdown = 60;

    const interval = setInterval(() => {
      this.countdown--;
      if (this.countdown <= 0) {
        clearInterval(interval);
        this.canResend = true;
      }
    }, 1000);
  }

  onCodeInput(event: any): void {
    const value = event.target.value;
    if (value.length === 6) {
      setTimeout(() => {
        if (this.resetForm.get('code')?.valid) {
          const newPasswordField = document.getElementById('newPassword') as HTMLInputElement;
          newPasswordField?.focus();
        }
      }, 100);
    }
  }

  onCodeKeyPress(event: KeyboardEvent): void {
    const char = String.fromCharCode(event.which);
    if (!/[0-9]/.test(char)) {
      event.preventDefault();
    }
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
    const password = group.get('newPassword');
    const confirmPassword = group.get('confirmPassword');
    
    if (!password || !confirmPassword) {
      return null;
    }
    
    return password.value === confirmPassword.value ? null : { passwordMismatch: true };
  }

  private markFormGroupTouched(form: FormGroup): void {
    Object.keys(form.controls).forEach(key => {
      const control = form.get(key);
      control?.markAsTouched();
    });
  }

  isFieldInvalid(form: FormGroup, fieldName: string): boolean {
    const field = form.get(fieldName);
    return !!(field && field.invalid && (field.dirty || field.touched));
  }

  getFieldError(form: FormGroup, fieldName: string): string {
    const field = form.get(fieldName);
    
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

    if (field?.errors?.['maxlength']) {
      const requiredLength = field.errors['maxlength'].requiredLength;
      return `${this.getFieldDisplayName(fieldName)} en fazla ${requiredLength} karakter olmalıdır.`;
    }

    if (fieldName === 'newPassword' && field?.errors?.['passwordStrength']) {
      const errors = field.errors['passwordStrength'];
      const missing = [];
      if (!errors.hasNumber) missing.push('rakam');
      if (!errors.hasUpper) missing.push('büyük harf');
      if (!errors.hasLower) missing.push('küçük harf');
      return `Şifre en az bir ${missing.join(', ')} içermelidir.`;
    }

    if (fieldName === 'confirmPassword' && form.errors?.['passwordMismatch']) {
      return 'Şifreler eşleşmiyor.';
    }
    
    return '';
  }

  private getFieldDisplayName(fieldName: string): string {
    const displayNames: { [key: string]: string } = {
      'email': 'E-posta',
      'code': 'Doğrulama kodu',
      'newPassword': 'Yeni şifre',
      'confirmPassword': 'Şifre tekrarı'
    };
    return displayNames[fieldName] || fieldName;
  }

  getPasswordStrength(): { strength: string; color: string; width: string } {
    const password = this.resetForm.get('newPassword')?.value || '';
    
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

  onCodePaste(event: ClipboardEvent): void {
    event.preventDefault();
    const paste = event.clipboardData?.getData('text') || '';
    const numbersOnly = paste.replace(/\D/g, '').substring(0, 6);
    
    if (numbersOnly.length === 6) {
      this.resetForm.patchValue({ code: numbersOnly });
    }
  }
}