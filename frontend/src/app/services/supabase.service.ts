// import { Injectable } from '@angular/core';
// import { createClient, SupabaseClient } from '@supabase/supabase-js';
// import { environment } from '../../environments/environment';

// @Injectable({
//   providedIn: 'root',
// })
// export class SupabaseService {
//   private readonly client: SupabaseClient | null;
//   private static readonly SUPABASE_URL_STORAGE_KEY = 'SUPABASE_URL';
//   private static readonly SUPABASE_ANON_KEY_STORAGE_KEY = 'SUPABASE_ANON_KEY';

//   constructor() {
//     const url =
//       this.getStorageValue(SupabaseService.SUPABASE_URL_STORAGE_KEY) ||
//       environment.supabase.url;
//     const anonKey =
//       this.getStorageValue(SupabaseService.SUPABASE_ANON_KEY_STORAGE_KEY) ||
//       environment.supabase.anonKey;

//     if (!url || !anonKey) {
//       this.client = null;
//       return;
//     }

//     this.client = createClient(url, anonKey, {
//       auth: {
//         persistSession: false,
//         autoRefreshToken: false,
//         detectSessionInUrl: false,
//       },
//     });
//   }

//   private getStorageValue(key: string) {
//     try {
//       return globalThis.localStorage?.getItem(key) ?? '';
//     } catch {
//       return '';
//     }
//   }

//   getClient() {
//     if (!this.client) {
//       throw new Error(
//         'Supabase no está configurado. Define supabase.url y supabase.anonKey en environment.'
//       );
//     }

//     return this.client;
//   }
// }
