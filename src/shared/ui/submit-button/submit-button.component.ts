import { Component, input, output } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  standalone: true,
  imports: [CommonModule],
  selector: 'app-submit-button',
  template: `
    <button
      type="submit"
      class="submit-btn"
      [disabled]="disabled() || loading()">
      @if (loading()) {
        <div class="spinner"></div>
        <span>{{ loadingText() }}</span>
      } @else {
        <span>{{ text() }}</span>
        @if (showIcon()) {
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
            <path
              d="M5 12H19M19 12L13 6M19 12L13 18"
              stroke="currentColor"
              stroke-width="2"
              stroke-linecap="round" />
          </svg>
        }
      }
    </button>
  `,
  styles: [
    `
      .submit-btn {
        width: 100%;
        padding: 1rem 2rem;
        background: linear-gradient(135deg, #646cff, #7c3aed);
        border: none;
        border-radius: 0.75rem;
        font-size: 1rem;
        font-weight: 600;
        color: white;
        cursor: pointer;
        display: flex;
        align-items: center;
        justify-content: center;
        gap: 0.5rem;
        transition: all 0.2s ease;
      }

      .submit-btn:hover:not(:disabled) {
        transform: translateY(-2px);
        box-shadow: 0 8px 20px rgba(100, 108, 255, 0.3);
      }

      .submit-btn:disabled {
        opacity: 0.6;
        transform: none;
        cursor: not-allowed;
      }

      .spinner {
        width: 18px;
        height: 18px;
        border: 2px solid rgba(255, 255, 255, 0.3);
        border-top-color: white;
        border-radius: 50%;
        animation: spin 0.6s linear infinite;
      }

      @keyframes spin {
        to {
          transform: rotate(360deg);
        }
      }
    `
  ]
})
export class SubmitButtonComponent {
  text = input.required<string>();
  loading = input(false);
  disabled = input(false);
  loadingText = input<string>('Загрузка...');
  showIcon = input(true);
}
