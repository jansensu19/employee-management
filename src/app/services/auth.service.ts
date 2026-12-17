import { Injectable, signal } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private storageKey = 'isLoggedIn';
  demoCredentials = {
    username: 'admin',
    password: 'admin123',
  };

  private loggedInState = signal<boolean>(this.readStoredAuth());

  login(username: string, password: string): boolean {
    const isValid =
      username.trim() === this.demoCredentials.username &&
      password === this.demoCredentials.password;

    if (isValid) {
      localStorage.setItem(this.storageKey, 'true');
      this.loggedInState.set(true);
      return true;
    }

    return false;
  }

  logout(): void {
    localStorage.removeItem(this.storageKey);
    this.loggedInState.set(false);
  }

  isLoggedIn(): boolean {
    return this.loggedInState() || this.readStoredAuth();
  }

  private readStoredAuth(): boolean {
    return typeof localStorage !== 'undefined' && localStorage.getItem(this.storageKey) === 'true';
  }
}
