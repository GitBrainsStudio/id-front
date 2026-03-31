import { Component, signal, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { LoginFormComponent } from '../../features/auth/components/login-form/login-form';
import { VerifyCodeFormComponent } from '../../features/auth/components/verify-code-form/verify-code-form';
import { AuthService } from '../../features/auth/services/auth.service';

type AuthStep = 'login' | 'verify';

@Component({
  standalone: true,
  imports: [CommonModule, LoginFormComponent, VerifyCodeFormComponent],
  selector: 'app-login-page',
  templateUrl: './login-page.html',
  styleUrls: ['./login-page.scss']
})
export class LoginPage {
  private authService = inject(AuthService);
  private router = inject(Router);

  step = signal<AuthStep>('login');
  tempEmail = signal('');
  isLoading = signal(false);

  onSendCode(email: string) {
    console.log('Sending code to:', email); // ← добавим лог

    this.isLoading.set(true);
    this.tempEmail.set(email);

    this.authService.sendCode(email).subscribe({
      next: response => {
        console.log('Code sent:', response); // ← лог успеха
        this.isLoading.set(false);
        this.step.set('verify'); // ← переключаем на форму кода
      },
      error: error => {
        console.error('Send code failed:', error.message);
        this.isLoading.set(false);
      }
    });
  }

  onVerify(code: string) {
    console.log('Verifying code:', code); // ← добавим лог

    this.isLoading.set(true);

    this.authService.verifyCode(this.tempEmail(), code).subscribe({
      next: () => {
        console.log('Verification success'); // ← лог успеха
        this.isLoading.set(false);
        this.router.navigate(['/dashboard']);
      },
      error: error => {
        console.error('Verification failed:', error.message);
        this.isLoading.set(false);
      }
    });
  }

  onResendCode() {
    console.log('Resending code to:', this.tempEmail()); // ← лог
    this.authService.sendCode(this.tempEmail()).subscribe();
  }

  onBackToLogin() {
    this.step.set('login');
  }
}
