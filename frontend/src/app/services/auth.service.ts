import { Injectable, signal } from '@angular/core';
import { ApiService } from './api.service';
import { firstValueFrom } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  isAuthenticated = signal(false);
  userFullName = signal('');
  userEmail = signal('');
  userRol = signal('');

  constructor(private readonly apiService: ApiService) {
    this.checkAuth();
  }

  private checkAuth() {
    const userId = this.apiService.getUserId();
    if (userId) {
      this.isAuthenticated.set(true);
      const storedName = localStorage.getItem('userName');
      const storedEmail = localStorage.getItem('userEmail');
      const storedRol = localStorage.getItem('userRol');
      
      if (storedName) this.userFullName.set(storedName);
      if (storedEmail) this.userEmail.set(storedEmail);
      if (storedRol) this.userRol.set(storedRol);
    }
  }

  async login(email: string, password: string): Promise<boolean> {
    try {
      const response = await firstValueFrom(
        this.apiService.login(email.trim(), password)
      );

      if (response?.usuario) {
        const usuario = response.usuario;
        
        // Guardar datos del usuario
        this.apiService.setUserId(usuario.id);
        this.userFullName.set(usuario.nombreCompleto || `${usuario.nombre} ${usuario.apellidos}`);
        this.userEmail.set(usuario.email);
        this.userRol.set(usuario.rol);
        this.isAuthenticated.set(true);

        // Guardar en localStorage
        localStorage.setItem('userName', this.userFullName());
        localStorage.setItem('userEmail', usuario.email);
        localStorage.setItem('userRol', usuario.rol);
        localStorage.setItem('token', response.token);

        return true;
      }

      return false;
    } catch (error) {
      console.error('Error en login:', error);
      this.isAuthenticated.set(false);
      this.userFullName.set('');
      this.userEmail.set('');
      this.userRol.set('');
      return false;
    }
  }

  async register(data: {
    nombre: string;
    apellidos: string;
    email: string;
    password: string;
    telefono?: string;
  }): Promise<boolean> {
    try {
      const response = await firstValueFrom(
        this.apiService.register({
          ...data,
          rol: 'ALUMNO'
        })
      );

      if (response) {
        // Después del registro exitoso, hacer login automático
        return await this.login(data.email, data.password);
      }

      return false;
    } catch (error) {
      console.error('Error en registro:', error);
      return false;
    }
  }

  logout() {
    this.isAuthenticated.set(false);
    this.userFullName.set('');
    this.userEmail.set('');
    this.userRol.set('');
    this.apiService.clearUserId();
    
    localStorage.removeItem('userName');
    localStorage.removeItem('userEmail');
    localStorage.removeItem('userRol');
    localStorage.removeItem('token');
  }

  isLoggedIn(): boolean {
    return this.isAuthenticated();
  }

  isCafeteria(): boolean {
    return (this.userRol() || '').trim().toUpperCase() === 'CAFETERIA';
  }

  /** Sincroniza nombre, email y rol con el backend (p. ej. pull-to-refresh en perfil). */
  async refreshProfileFromServer(): Promise<boolean> {
    const id = this.apiService.getUserId();
    if (!id) {
      return false;
    }
    try {
      const u = await firstValueFrom(this.apiService.getCurrentUser());
      if (!u) {
        return false;
      }
      const name =
        u.nombreCompleto?.trim() ||
        `${u.nombre ?? ''} ${u.apellidos ?? ''}`.trim();
      this.userFullName.set(name);
      this.userEmail.set(u.email ?? '');
      this.userRol.set((u.rol ?? '').trim());
      localStorage.setItem('userName', name);
      if (u.email) {
        localStorage.setItem('userEmail', u.email);
      }
      if (u.rol) {
        localStorage.setItem('userRol', u.rol);
      }
      return true;
    } catch (e) {
      console.error('Error refrescando perfil:', e);
      return false;
    }
  }

  /** Tras cambiar rol desde el panel admin, mantener sesión coherente si afecta al usuario actual. */
  applyRoleChangeForCurrentUser(userId: number, rol: string): void {
    const currentId = this.apiService.getUserId();
    if (currentId !== null && currentId === userId) {
      const normalized = rol.trim().toUpperCase();
      this.userRol.set(normalized);
      localStorage.setItem('userRol', normalized);
    }
  }
}