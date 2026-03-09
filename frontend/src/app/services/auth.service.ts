import { Injectable, signal } from '@angular/core';
import { SupabaseService } from './supabase.service';

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  isAuthenticated = signal(false);
  userFullName = signal('');

  constructor(private supabaseService: SupabaseService) {}

  async login(email: string, password: string) {
    try {
      const response = await this.supabaseService
        .getClient()
        .auth.signInWithPassword({
          email: email.trim(),
          password,
        });

      if (response.error) {
        console.error('Error en login con Supabase:', response.error);
        this.isAuthenticated.set(false);
        this.userFullName.set('');
        return false;
      }

      const metadata = response.data.user?.user_metadata;
      const nombre =
        typeof metadata?.['nombre'] === 'string' ? metadata['nombre'].trim() : '';
      const apellidos =
        typeof metadata?.['apellidos'] === 'string'
          ? metadata['apellidos'].trim()
          : '';
      const fullName = `${nombre} ${apellidos}`.trim();

      this.userFullName.set(fullName || response.data.user?.email || 'Usuario');
      this.isAuthenticated.set(true);
      return true;
    } catch (error) {
      console.error('Error inesperado en login:', error);
      this.isAuthenticated.set(false);
      this.userFullName.set('');
      return false;
    }
  }

  async logout() {
    try {
      const { error } = await this.supabaseService.getClient().auth.signOut();

      if (error) {
        console.error('Error al cerrar sesión en Supabase:', error);
      }
    } catch (error) {
      console.error('Error inesperado en logout:', error);
    }

    this.isAuthenticated.set(false);
    this.userFullName.set('');
  }
}
