// features/auth/services/auth.service.ts
import { Injectable, signal, inject, Inject, PLATFORM_ID } from '@angular/core';
import { Observable, throwError } from 'rxjs';
import { Router } from '@angular/router';
import { isPlatformBrowser, isPlatformServer } from '@angular/common';
import { StorageHelper } from '../../../../shared/helpers/storage.helper';

export interface User {
  id: string;
  email: string;
  name: string;
  roles: string[];
  services: string[];
  permissions: Record<string, string[]>;
}

export interface AuthResponse {
  token: string;
  user: User;
  expiresIn: number;
}

interface MockUser {
  password: string;
  user: User;
}

@Injectable({ providedIn: 'root' })
export class AuthService {
  private router = inject(Router);
  private platformId = inject(PLATFORM_ID);

  // Состояние пользователя
  private userSignal = signal<User | null>(null);
  private tokenSignal = signal<string | null>(null);
  private loadingSignal = signal(false);

  // Публичные сигналы
  readonly user = this.userSignal.asReadonly();
  readonly token = this.tokenSignal.asReadonly();
  readonly isLoading = this.loadingSignal.asReadonly();
  readonly isAuthenticated = () => !!this.userSignal();
  readonly isAdmin = () => this.userSignal()?.roles.includes('admin') ?? false;

  // Мок-данные для тестирования
  private mockUsers: Map<string, MockUser> = new Map();

  constructor() {
    this.initMockUsers();

    // Загружаем сохраненную авторизацию только в браузере
    if (isPlatformBrowser(this.platformId)) {
      this.loadStoredAuth();
    }
  }

  private initMockUsers(): void {
    // Админ
    const adminUser: User = {
      id: '1',
      email: 'admin@example.com',
      name: 'Admin User',
      roles: ['admin', 'user'],
      services: ['identity', 'admin-panel', 'app1', 'app2', 'app3'],
      permissions: {
        'admin-panel': ['view', 'edit', 'delete', 'manage-users'],
        app1: ['view', 'edit', 'delete'],
        app2: ['view', 'edit'],
        app3: ['view']
      }
    };
    this.mockUsers.set('admin@example.com', {
      password: 'admin123',
      user: adminUser
    });

    // Обычный пользователь
    const regularUser: User = {
      id: '2',
      email: 'user@example.com',
      name: 'Regular User',
      roles: ['user'],
      services: ['app1', 'app2'],
      permissions: {
        app1: ['view', 'edit'],
        app2: ['view']
      }
    };
    this.mockUsers.set('user@example.com', {
      password: 'user123',
      user: regularUser
    });

    // Менеджер
    const managerUser: User = {
      id: '3',
      email: 'manager@example.com',
      name: 'Manager User',
      roles: ['manager', 'user'],
      services: ['app1', 'app2', 'admin-panel'],
      permissions: {
        app1: ['view', 'edit'],
        app2: ['view', 'edit'],
        'admin-panel': ['view']
      }
    };
    this.mockUsers.set('manager@example.com', {
      password: 'manager123',
      user: managerUser
    });
  }

  /**
   * Вход по email и паролю
   */
  login(
    email: string,
    password: string,
    rememberMe: boolean = false
  ): Observable<AuthResponse> {
    this.loadingSignal.set(true);

    return new Observable<AuthResponse>(observer => {
      setTimeout(() => {
        const mockUser = this.mockUsers.get(email);

        if (!mockUser || mockUser.password !== password) {
          this.loadingSignal.set(false);
          observer.error(new Error('Неверный email или пароль'));
          return;
        }

        const token = this.generateToken(mockUser.user);
        const response: AuthResponse = {
          token,
          user: mockUser.user,
          expiresIn: 3600
        };

        this.handleAuthResponse(response, rememberMe);
        this.loadingSignal.set(false);
        observer.next(response);
        observer.complete();
      }, 1000);
    });
  }

  /**
   * Отправка кода подтверждения на email
   */
  sendCode(email: string): Observable<{ message: string }> {
    this.loadingSignal.set(true);

    return new Observable<{ message: string }>(observer => {
      setTimeout(() => {
        const userExists = this.mockUsers.has(email);

        if (!userExists) {
          console.log(`📧 Код отправлен на ${email} (новый пользователь)`);
        } else {
          console.log(
            `📧 Код отправлен на ${email} (существующий пользователь)`
          );
        }

        const mockCode = '123456';
        console.log(`🔐 Код подтверждения для ${email}: ${mockCode}`);

        this.loadingSignal.set(false);
        observer.next({ message: 'Код отправлен на ваш email' });
        observer.complete();
      }, 800);
    });
  }

  /**
   * Подтверждение кода из email
   */
  verifyCode(email: string, code: string): Observable<AuthResponse> {
    this.loadingSignal.set(true);

    return new Observable<AuthResponse>(observer => {
      setTimeout(() => {
        if (code !== '123456') {
          this.loadingSignal.set(false);
          observer.error(new Error('Неверный код подтверждения'));
          return;
        }

        let user: User;
        const existingUser = this.mockUsers.get(email);

        if (existingUser) {
          user = existingUser.user;
        } else {
          // Создаем нового пользователя
          user = {
            id: Date.now().toString(),
            email,
            name: email.split('@')[0],
            roles: ['user'],
            services: ['app1'],
            permissions: {
              app1: ['view']
            }
          };

          // Сохраняем в мок-базу
          this.mockUsers.set(email, {
            password: '',
            user
          });
        }

        const token = this.generateToken(user);
        const response: AuthResponse = {
          token,
          user,
          expiresIn: 3600
        };

        this.handleAuthResponse(response, true);
        this.loadingSignal.set(false);
        observer.next(response);
        observer.complete();
      }, 1000);
    });
  }

  /**
   * Обновление токена
   */
  refreshToken(): Observable<{ token: string }> {
    const currentUser = this.userSignal();

    if (!currentUser) {
      return throwError(() => new Error('Нет активной сессии'));
    }

    return new Observable<{ token: string }>(observer => {
      setTimeout(() => {
        const newToken = this.generateToken(currentUser);

        if (isPlatformBrowser(this.platformId)) {
          StorageHelper.setItem('jwt_token', newToken, true);
        }

        this.tokenSignal.set(newToken);
        observer.next({ token: newToken });
        observer.complete();
      }, 500);
    });
  }

  /**
   * Выход из системы
   */
  logout(): void {
    this.userSignal.set(null);
    this.tokenSignal.set(null);

    if (isPlatformBrowser(this.platformId)) {
      StorageHelper.removeItem('jwt_token');
      StorageHelper.removeItem('user');
    }

    this.router.navigate(['/login']);
  }

  /**
   * Проверка доступа к сервису
   */
  hasAccess(service: string): boolean {
    const user = this.userSignal();
    return user?.services.includes(service) ?? false;
  }

  /**
   * Проверка конкретного права
   */
  hasPermission(service: string, action: string): boolean {
    const user = this.userSignal();
    return user?.permissions[service]?.includes(action) ?? false;
  }

  /**
   * Получение доступных сервисов пользователя
   */
  getUserServices(): string[] {
    return this.userSignal()?.services ?? [];
  }

  /**
   * Получение ролей пользователя
   */
  getUserRoles(): string[] {
    return this.userSignal()?.roles ?? [];
  }

  /**
   * Генерация JWT-подобного токена
   */
  private generateToken(user: User): string {
    const payload = {
      sub: user.id,
      email: user.email,
      roles: user.roles,
      services: user.services,
      permissions: user.permissions,
      exp: Date.now() + 3600000,
      iat: Date.now()
    };

    const header = btoa(JSON.stringify({ alg: 'HS256', typ: 'JWT' }));
    const encodedPayload = btoa(JSON.stringify(payload));
    const signature = btoa('fake_signature');

    return `${header}.${encodedPayload}.${signature}`;
  }

  /**
   * Сохранение данных авторизации
   */
  private handleAuthResponse(response: AuthResponse, remember: boolean): void {
    this.userSignal.set(response.user);
    this.tokenSignal.set(response.token);

    if (isPlatformBrowser(this.platformId)) {
      StorageHelper.setItem('jwt_token', response.token, remember);
      StorageHelper.setItem('user', response.user, remember);
    }
  }

  /**
   * Загрузка сохраненной авторизации
   */
  private loadStoredAuth(): void {
    const token = StorageHelper.getItem<string>('jwt_token');
    const user = StorageHelper.getItem<User>('user');

    if (token && user) {
      this.tokenSignal.set(token);
      this.userSignal.set(user);
    }
  }
}
