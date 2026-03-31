// shared/helpers/storage.helper.ts
export class StorageHelper {
  private static prefix = 'id_';

  /**
   * Проверка, что код выполняется в браузере
   */
  private static isBrowser(): boolean {
    return typeof window !== 'undefined' && typeof localStorage !== 'undefined';
  }

  static setItem(key: string, value: any, remember: boolean = true): void {
    if (!this.isBrowser()) return;

    const storage = remember ? localStorage : sessionStorage;
    storage.setItem(this.prefix + key, JSON.stringify(value));
  }

  static getItem<T>(key: string): T | null {
    if (!this.isBrowser()) return null;

    const value =
      localStorage.getItem(this.prefix + key) ||
      sessionStorage.getItem(this.prefix + key);

    if (!value) return null;

    try {
      return JSON.parse(value) as T;
    } catch {
      return value as T;
    }
  }

  static removeItem(key: string): void {
    if (!this.isBrowser()) return;

    localStorage.removeItem(this.prefix + key);
    sessionStorage.removeItem(this.prefix + key);
  }

  static clear(): void {
    if (!this.isBrowser()) return;

    const keys = [...Array(localStorage.length).keys()]
      .map(i => localStorage.key(i))
      .filter(key => key?.startsWith(this.prefix));

    keys.forEach(key => {
      localStorage.removeItem(key!);
      sessionStorage.removeItem(key!);
    });
  }
}
