import { Injectable, signal } from '@angular/core';
import { SupabaseService } from './supabase.service';

export type AppUserRole = 'ALUMNO' | 'EMPLEADO' | 'ADMIN';

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  isAuthenticated = signal(false);
  userFullName = signal('');
  userId = signal<string | null>(null);
  userEmail = signal<string | null>(null);
  userRole = signal<AppUserRole | null>(null);

  constructor(private readonly supabaseService: SupabaseService) {}

  private normalizeRole(value: unknown): AppUserRole | null {
    if (typeof value !== 'string') {
      return null;
    }

    const normalized = value.trim().toUpperCase();
    if (normalized === 'ALUMNO' || normalized === 'EMPLEADO' || normalized === 'ADMIN') {
      return normalized as AppUserRole;
    }

    return null;
  }

  async refreshUserRole(emailOverride?: string | null) {
    const email = (emailOverride ?? this.userEmail() ?? '').trim();
    if (!email) {
      this.userRole.set(null);
      return null;
    }

    try {
      const { data: row, error } = await this.supabaseService
        .getClient()
        .from('usuarios')
        .select('rol')
        .eq('email', email)
        .maybeSingle();

      if (error) {
        console.warn('[AuthService] refreshUserRole error:', error);
        this.userRole.set(null);
        return null;
      }

      const normalizedRole = this.normalizeRole(row?.rol);
      this.userRole.set(normalizedRole);
      return normalizedRole;
    } catch (e) {
      console.warn('[AuthService] refreshUserRole unexpected error:', e);
      this.userRole.set(null);
      return null;
    }
  }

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
        this.userId.set(null);
        this.userEmail.set(null);
        return false;
      }

      this.userId.set(response.data.user?.id ?? null);
      this.userEmail.set(response.data.user?.email ?? null);

      // Source of truth for UI permissions: public.usuarios.rol
      const authEmail = response.data.user?.email?.trim() ?? '';
      await this.refreshUserRole(authEmail || null);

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
      this.userId.set(null);
      this.userEmail.set(null);
      this.userRole.set(null);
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
    this.userId.set(null);
    this.userEmail.set(null);
    this.userRole.set(null);
  }
}
