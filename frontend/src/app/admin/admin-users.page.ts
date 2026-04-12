import { Component, OnInit, ViewChild, computed, inject, signal } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import {
  IonHeader,
  IonToolbar,
  IonTitle,
  IonContent,
  IonSearchbar,
  IonCard,
  IonCardHeader,
  IonCardTitle,
  IonCardContent,
  IonText,
  IonSelect,
  IonSelectOption,
  IonSpinner,
  IonRefresher,
  IonRefresherContent,
} from '@ionic/angular/standalone';
import { ToastController } from '@ionic/angular';
import { HttpErrorResponse } from '@angular/common/http';
import { Router } from '@angular/router';
import { ApiService } from '../services/api.service';
import { AuthService } from '../services/auth.service';

export interface AdminUserRow {
  id: number;
  nombre: string;
  apellidos: string;
  email: string;
  rol: string;
  nombreCompleto?: string;
}

@Component({
  selector: 'app-admin-users',
  templateUrl: 'admin-users.page.html',
  styleUrls: ['admin-users.page.scss'],
  imports: [
    IonHeader,
    IonToolbar,
    IonTitle,
    IonContent,
    IonSearchbar,
    IonCard,
    IonCardHeader,
    IonCardTitle,
    IonCardContent,
    IonText,
    IonSelect,
    IonSelectOption,
    IonSpinner,
    IonRefresher,
    IonRefresherContent,
  ],
})
export class AdminUsersPage implements OnInit {
  @ViewChild(IonContent) private content?: IonContent;

  readonly roles: { value: string; label: string }[] = [
    { value: 'ALUMNO', label: 'Alumno' },
    { value: 'PROFESOR', label: 'Profesor' },
    { value: 'CAFETERIA', label: 'Cafetería' },
  ];

  users = signal<AdminUserRow[]>([]);
  searchTerm = signal('');
  roleUi = signal<Record<number, string>>({});
  updatingUserId = signal<number | null>(null);
  isLoading = false;
  loadError = false;

  private readonly toastCtrl = inject(ToastController);
  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);

  filteredUsers = computed(() => {
    const list = this.users();
    const q = this.searchTerm().toLowerCase().trim();
    if (!q) {
      return list;
    }
    return list.filter((u) => {
      const name = (u.nombreCompleto || `${u.nombre} ${u.apellidos}`).toLowerCase();
      const email = (u.email || '').toLowerCase();
      return name.includes(q) || email.includes(q);
    });
  });

  constructor(private readonly api: ApiService) {}

  ngOnInit(): void {
    void this.loadUsers();
  }

  async loadUsers(fromRefresh = false): Promise<void> {
    if (!fromRefresh) {
      this.isLoading = true;
    }
    this.loadError = false;
    try {
      const data = await firstValueFrom(this.api.getUsuariosCafeteria());
      const rows: AdminUserRow[] = Array.isArray(data) ? data : [];
      this.users.set(rows);
      const map: Record<number, string> = {};
      for (const u of rows) {
        map[u.id] = (u.rol || 'ALUMNO').toUpperCase();
      }
      this.roleUi.set(map);
    } catch (e) {
      console.error('Error cargando usuarios:', e);
      this.loadError = true;
      this.users.set([]);
      this.roleUi.set({});
    } finally {
      if (!fromRefresh) {
        this.isLoading = false;
      }
    }
  }

  onSearchInput(ev: CustomEvent): void {
    const v = (ev.detail as { value?: string | null })?.value ?? '';
    this.searchTerm.set(String(v));
  }

  async onRoleSelectChange(userId: number, ev: CustomEvent): Promise<void> {
    const newRol = String((ev.detail as { value: string }).value || '').toUpperCase();
    const prevRol = (this.roleUi()[userId] || 'ALUMNO').toUpperCase();
    if (newRol === prevRol) {
      return;
    }

    this.roleUi.update((m) => ({ ...m, [userId]: newRol }));
    this.updatingUserId.set(userId);

    try {
      const updated = await firstValueFrom(
        this.api.actualizarRolUsuarioCafeteria(userId, newRol)
      );
      const rol = String(updated?.rol ?? newRol).toUpperCase();
      this.users.update((list) =>
        list.map((u) =>
          u.id === userId
            ? {
                ...u,
                rol,
                nombreCompleto: updated?.nombreCompleto ?? u.nombreCompleto,
                nombre: updated?.nombre ?? u.nombre,
                apellidos: updated?.apellidos ?? u.apellidos,
              }
            : u
        )
      );
      this.roleUi.update((m) => ({ ...m, [userId]: rol }));
      this.authService.applyRoleChangeForCurrentUser(userId, rol);
      if (!this.authService.isCafeteria()) {
        await this.router.navigateByUrl('/tabs/menu', { replaceUrl: true });
      }

      const toast = await this.toastCtrl.create({
        message: 'Rol actualizado',
        duration: 2000,
        color: 'success',
        position: 'bottom',
      });
      await toast.present();
    } catch (err: unknown) {
      this.roleUi.update((m) => ({ ...m, [userId]: prevRol }));
      const status = err instanceof HttpErrorResponse ? err.status : 0;
      let message = 'No se pudo cambiar el rol';
      if (status === 403) {
        message = 'No tienes permiso para este cambio';
      } else if (status === 404) {
        message = 'Usuario no encontrado';
      } else if (status === 400) {
        message =
          'Cambio no permitido (por ejemplo, no puede quedar sin ningún usuario cafetería activo)';
      }
      const toast = await this.toastCtrl.create({
        message,
        duration: 3500,
        color: 'danger',
        position: 'bottom',
      });
      await toast.present();
    } finally {
      this.updatingUserId.set(null);
    }
  }

  roleFor(userId: number): string {
    return this.roleUi()[userId] ?? 'ALUMNO';
  }

  displayName(u: AdminUserRow): string {
    return u.nombreCompleto?.trim() || `${u.nombre} ${u.apellidos}`.trim();
  }

  async doRefresh(ev: CustomEvent): Promise<void> {
    await this.loadUsers(true);
    (ev.target as HTMLIonRefresherElement).complete();
    requestAnimationFrame(() => {
      void this.content?.scrollToTop(0);
    });
  }
}
