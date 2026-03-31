import { Component, input } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  standalone: true,
  imports: [CommonModule],
  selector: 'app-error-message',
  template: `
    @if (message()) {
      <div class="error-message">
        <span class="error-icon">⚠</span>
        <span>{{ message() }}</span>
      </div>
    }
  `,
  styles: [
    `
      .error-message {
        display: flex;
        align-items: center;
        gap: 0.25rem;
        font-size: 0.75rem;
        color: #ff4d4f;
        margin-top: 0.25rem;
      }

      .error-icon {
        font-size: 0.7rem;
      }
    `
  ]
})
export class ErrorMessageComponent {
  message = input<string>('');
}
