import { Component } from '@angular/core';
import { NgIf } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import {
	IonHeader,
	IonToolbar,
	IonTitle,
	IonContent,
	IonCard,
	IonCardContent,
	IonItem,
	IonLabel,
	IonInput,
	IonButton,
	IonText,
} from '@ionic/angular/standalone';
import { AuthService } from '../services/auth.service';

@Component({
	selector: 'app-login',
	templateUrl: 'login.page.html',
	styleUrls: ['login.page.scss'],
	imports: [
		NgIf,
		RouterLink,
		ReactiveFormsModule,
		IonHeader,
		IonToolbar,
		IonTitle,
		IonContent,
		IonCard,
		IonCardContent,
		IonItem,
		IonLabel,
		IonInput,
		IonButton,
		IonText,
	],
})
export class LoginPage {
	loginError = '';
  isSubmitting = false;

	loginForm = this.formBuilder.group({
		email: ['', [Validators.required, Validators.email]],
		password: ['', [Validators.required]],
	});

	constructor(
		private formBuilder: FormBuilder,
		private router: Router,
		private authService: AuthService
	) {}

	async submitLogin() {
		this.loginError = '';

		if (this.loginForm.invalid) {
			this.loginForm.markAllAsTouched();
			return;
		}

		const email = this.loginForm.value.email ?? '';
		const password = this.loginForm.value.password ?? '';

    this.isSubmitting = true;

    const isValid = await this.authService.login(email, password);

    this.isSubmitting = false;

		if (!isValid) {
			this.loginError = 'Credenciales incorrectas';
			return;
		}

		this.router.navigate(['/tabs/menu'], { replaceUrl: true });
	}

	async submitDevLogin() {
		this.loginError = '';
		this.isSubmitting = true;

		const isValid = await this.authService.login('test3@test3.com', '123456');

		this.isSubmitting = false;

		if (!isValid) {
			this.loginError = 'No se pudo acceder con Dev Login';
			return;
		}

		this.router.navigate(['/tabs/menu'], { replaceUrl: true });
	}
}
