import { Injectable, signal } from '@angular/core';

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  isAuthenticated = signal(false);

  login(email: string, password: string) {
    const isValid = email === 'test@test.com' && password === '1234';
    this.isAuthenticated.set(isValid);
    return isValid;
  }

  logout() {
    this.isAuthenticated.set(false);
  }
}
