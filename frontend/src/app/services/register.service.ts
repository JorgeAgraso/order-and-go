import { Injectable } from '@angular/core';
import { AuthResponse } from '@supabase/supabase-js';
import { SupabaseService } from './supabase.service';

@Injectable({
  providedIn: 'root',
})
export class RegisterService {
  constructor(private supabaseService: SupabaseService) {}

  async signUp(
    email: string,
    password: string,
    nombre: string,
    apellidos: string,
    telefono?: string
  ): Promise<AuthResponse> {
    try {
      console.log('[RegisterService] ejecutando supabase.auth.signUp', {
        email,
        nombre,
        apellidos,
        telefono: telefono ?? null,
        rol: 'ALUMNO',
        passwordLength: password.length,
      });

      const response = await this.supabaseService.getClient().auth.signUp({
        email,
        password,
        options: {
          data: {
            nombre,
            apellidos,
            telefono: telefono ?? null,
            rol: 'ALUMNO',
          },
        },
      });

      if (response.error) {
        console.error('Error en registro con Supabase:', response.error);
      } else {
        console.log('Registro auth completado:', {
          userId: response.data.user?.id ?? null,
          email: response.data.user?.email ?? null,
          hasSession: !!response.data.session,
          identities: response.data.user?.identities?.length ?? 0,
        });
      }

      return response;
    } catch (error) {
      console.error('Error inesperado en signUp:', error);
      throw error;
    }
  }
}
