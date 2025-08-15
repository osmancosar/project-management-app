import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class StorageService {
  private readonly STORAGE_PREFIX = 'project_mgmt_';

  // LocalStorage methods
  setItem(key: string, value: any): void {
    try {
      const serializedValue = JSON.stringify(value);
      localStorage.setItem(this.STORAGE_PREFIX + key, serializedValue);
    } catch (error) {
      console.error('Error saving to localStorage:', error);
    }
  }

  getItem<T>(key: string): T | null {
    try {
      const item = localStorage.getItem(this.STORAGE_PREFIX + key);
      return item ? JSON.parse(item) : null;
    } catch (error) {
      console.error('Error reading from localStorage:', error);
      return null;
    }
  }

  removeItem(key: string): void {
    localStorage.removeItem(this.STORAGE_PREFIX + key);
  }

  clear(): void {
    const keys = Object.keys(localStorage);
    keys.forEach(key => {
      if (key.startsWith(this.STORAGE_PREFIX)) {
        localStorage.removeItem(key);
      }
    });
  }

  // Auth specific methods
  setAuthToken(token: string): void {
    this.setItem('auth_token', token);
  }

  getAuthToken(): string | null {
    return this.getItem<string>('auth_token');
  }

  removeAuthToken(): void {
    this.removeItem('auth_token');
  }

  setRefreshToken(token: string): void {
    this.setItem('refresh_token', token);
  }

  getRefreshToken(): string | null {
    return this.getItem<string>('refresh_token');
  }

  removeRefreshToken(): void {
    this.removeItem('refresh_token');
  }

  setCurrentUser(user: any): void {
    this.setItem('current_user', user);
  }

  getCurrentUser(): any {
    return this.getItem('current_user');
  }

  removeCurrentUser(): void {
    this.removeItem('current_user');
  }
}