import { Component, signal, output, input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ErrorMessageComponent } from '../../../../../shared/ui/error-message/error-message.component';
import { SubmitButtonComponent } from '../../../../../shared/ui/submit-button/submit-button.component';
import { LogoComponent } from '../../../../../shared/ui/logo/logo.component';

@Component({
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    ErrorMessageComponent,
    SubmitButtonComponent,
    LogoComponent
  ],
  selector: 'app-login-form',
  templateUrl: './login-form.html',
  styleUrls: ['./login-form.scss']
})
export class LoginFormComponent {
  email = signal('');
  emailError = signal('');

  isLoading = input(false);
  sendCode = output<string>(); // ← output эмитит string

  validateEmail() {
    const value = this.email();
    if (!value) {
      this.emailError.set('Email обязателен');
    } else if (!value.includes('@')) {
      this.emailError.set('Введите корректный email');
    } else {
      this.emailError.set('');
    }
  }

  onSubmit() {
    console.log('Form submitted, email:', this.email()); // ← лог
    this.validateEmail();

    if (!this.emailError()) {
      this.sendCode.emit(this.email()); // ← эмитим email
    }
  }
}
