import {
  Component,
  signal,
  input,
  output,
  OnInit,
  OnDestroy
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { SubmitButtonComponent } from '../../../../../shared/ui/submit-button/submit-button.component';

@Component({
  standalone: true,
  imports: [CommonModule, FormsModule, SubmitButtonComponent],
  selector: 'app-verify-code-form',
  templateUrl: './verify-code-form.html',
  styleUrls: ['./verify-code-form.scss']
})
export class VerifyCodeFormComponent implements OnInit, OnDestroy {
  email = input.required<string>();
  isLoading = input(false);

  verify = output<string>();
  resend = output<void>();
  back = output<void>();

  code = ['', '', '', '', '', ''];
  countdown = signal(0);
  private interval: any;

  ngOnInit() {
    this.startCountdown();
  }

  ngOnDestroy() {
    if (this.interval) clearInterval(this.interval);
  }

  isCodeComplete(): boolean {
    return this.code.every(digit => digit.length === 1);
  }

  onDigitInput(index: number, event: Event) {
    const input = event.target as HTMLInputElement;
    if (input.value && index < 5) {
      const nextInput = input.parentElement?.children[
        index + 1
      ] as HTMLInputElement;
      nextInput?.focus();
    }
  }

  onKeyDown(index: number, event: KeyboardEvent) {
    const target = event.target as HTMLInputElement;
    if (event.key === 'Backspace' && !target.value && index > 0) {
      const prevInput = target.parentElement?.children[
        index - 1
      ] as HTMLInputElement;
      prevInput?.focus();
    }
  }

  onSubmit() {
    if (this.isCodeComplete()) {
      this.verify.emit(this.code.join(''));
    }
  }

  onResend() {
    this.resend.emit();
    this.startCountdown();
  }

  onBack() {
    this.back.emit();
  }

  private startCountdown() {
    this.countdown.set(60);
    if (this.interval) clearInterval(this.interval);

    this.interval = setInterval(() => {
      this.countdown.update(v => v - 1);
      if (this.countdown() <= 0) clearInterval(this.interval);
    }, 1000);
  }
}
