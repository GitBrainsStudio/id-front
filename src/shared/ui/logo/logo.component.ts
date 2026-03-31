import { Component, input } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  standalone: true,
  imports: [CommonModule],
  selector: 'app-logo',
  template: `
    <div
      class="logo-wrapper"
      [class.small]="size() === 'small'"
      [class.large]="size() === 'large'">
      @if (imageUrl()) {
        <img [src]="imageUrl()" [alt]="alt()" class="logo-image" />
      } @else {
        <svg class="logo-svg" viewBox="0 0 40 40" fill="none">
          <path
            d="M20 4L4 20L20 36L36 20L20 4Z"
            stroke="currentColor"
            stroke-width="2"
            fill="none" />
          <circle cx="20" cy="20" r="6" fill="currentColor" />
        </svg>
      }
    </div>
  `,
  styles: [
    `
      .logo-wrapper {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        border-radius: 50%;
        background: linear-gradient(
          135deg,
          rgba(100, 108, 255, 0.2),
          rgba(124, 58, 237, 0.2)
        );
      }

      .logo-wrapper:hover {
        transform: scale(1.05);
        box-shadow: 0 0 20px rgba(100, 108, 255, 0.3);
      }

      .logo-image {
        width: 100%;
        height: 100%;
        object-fit: cover;
        border-radius: 50%;
      }

      .logo-svg {
        width: 100%;
        height: 100%;
        color: #646cff;
      }

      /* Размеры */
      .logo-wrapper {
        width: 48px;
        height: 48px;
      }

      .logo-wrapper.small {
        width: 32px;
        height: 32px;
      }

      .logo-wrapper.large {
        width: 64px;
        height: 64px;
      }
    `
  ]
})
export class LogoComponent {
  imageUrl = input<string>(
    'https://gitbrainsstudio.github.io/media/assets/images/logo.jpg'
  );
  alt = input<string>('Logo');
  size = input<'small' | 'medium' | 'large'>('medium');
}
