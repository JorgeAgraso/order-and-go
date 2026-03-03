import { Component } from '@angular/core';
import { NgIf } from '@angular/common';
import {
  AbstractControl,
  FormBuilder,
  ReactiveFormsModule,
  ValidationErrors,
  ValidatorFn,
  Validators,
} from '@angular/forms';
import { Router } from '@angular/router';
import {
  IonBackButton,
  IonButton,
  IonButtons,
  IonCard,
  IonCardContent,
  IonContent,
  IonHeader,
  IonInput,
  IonItem,
  IonLabel,
  IonText,
  IonTitle,
  IonToolbar,
} from '@ionic/angular/standalone';
import { RegisterService } from '../services/register.service';

@Component({
  selector: 'app-register',
  templateUrl: 'register.page.html',
  styleUrls: ['register.page.scss'],
  imports: [
    NgIf,
    ReactiveFormsModule,
    IonHeader,
    IonToolbar,
    IonTitle,
    IonButtons,
    IonBackButton,
    IonContent,
    IonCard,
    IonCardContent,
    IonItem,
    IonLabel,
    IonInput,
    IonText,
    IonButton,
  ],
})
export class RegisterPage {
  successMessage = '';
  errorMessage = '';
  isSubmitting = false;

  registerForm = this.formBuilder.group(
    {
      email: ['', [Validators.required, Validators.email]],
      nombre: ['', [Validators.required]],
      apellidos: ['', [Validators.required]],
      password: ['', [Validators.required]],
      confirmPassword: ['', [Validators.required]],
      telefono: [''],
    },
    { validators: this.passwordMatchValidator() }
  );

  constructor(
    private formBuilder: FormBuilder,
    private registerService: RegisterService,
    private router: Router
  ) {}

  async submitRegister() {
    this.successMessage = '';
    this.errorMessage = '';

    console.log('[RegisterPage] submitRegister iniciado');

    if (this.registerForm.invalid) {
      console.log('[RegisterPage] formulario inválido', {
        errors: this.registerForm.errors,
        controls: {
          email: this.registerForm.controls.email.errors,
          nombre: this.registerForm.controls.nombre.errors,
          apellidos: this.registerForm.controls.apellidos.errors,
          password: this.registerForm.controls.password.errors,
          confirmPassword: this.registerForm.controls.confirmPassword.errors,
          telefono: this.registerForm.controls.telefono.errors,
        },
      });
      this.registerForm.markAllAsTouched();
      return;
    }

    const email = (this.registerForm.value.email ?? '').trim();
    const nombre = (this.registerForm.value.nombre ?? '').trim();
    const apellidos = (this.registerForm.value.apellidos ?? '').trim();
    const password = this.registerForm.value.password ?? '';
    const telefono = (this.registerForm.value.telefono ?? '').trim();

    console.log('[RegisterPage] payload listo para enviar', {
      email,
      nombre,
      apellidos,
      telefono: telefono || null,
      passwordLength: password.length,
    });

    this.isSubmitting = true;

    try {
      const response = await this.registerService.signUp(
        email,
        password,
        nombre,
        apellidos,
        telefono || undefined
      );

      console.log('[RegisterPage] respuesta de signUp recibida', {
        hasError: !!response.error,
        userId: response.data.user?.id ?? null,
        email: response.data.user?.email ?? null,
      });

      if (response.error) {
        this.errorMessage = response.error.message;
        return;
      }

      this.successMessage =
        'Cuenta creada correctamente. Revisa tu correo para confirmar el registro.';
      this.registerForm.reset();
      await this.router.navigate(['/login'], { replaceUrl: true });
    } catch (error) {
      console.error(error);
      this.errorMessage = 'No se pudo completar el registro.';
    } finally {
      this.isSubmitting = false;
    }
  }

  get hasPasswordMismatch() {
    const form = this.registerForm;
    const confirmControl = form.controls.confirmPassword;

    return (
      form.hasError('passwordMismatch') &&
      (confirmControl.touched || confirmControl.dirty)
    );
  }

  private passwordMatchValidator(): ValidatorFn {
    return (control: AbstractControl): ValidationErrors | null => {
      const password = control.get('password')?.value ?? '';
      const confirmPassword = control.get('confirmPassword')?.value ?? '';

      if (!password || !confirmPassword) {
        return null;
      }

      return password === confirmPassword ? null : { passwordMismatch: true };
    };
  }
}
