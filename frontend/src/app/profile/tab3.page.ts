import { Component, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import {
  IonHeader,
  IonToolbar,
  IonTitle,
  IonContent,
  IonItem,
  IonLabel,
  IonToggle,
  IonFooter,
  IonButton,
  IonRefresher,
  IonRefresherContent,
} from '@ionic/angular/standalone';
import { AuthService } from '../services/auth.service';

@Component({
  selector: 'app-tab3',
  templateUrl: 'tab3.page.html',
  styleUrls: ['tab3.page.scss'],
  imports: [
    IonHeader,
    IonToolbar,
    IonTitle,
    IonContent,
    IonItem,
    IonLabel,
    IonToggle,
    IonFooter,
    IonButton,
    IonRefresher,
    IonRefresherContent,
  ],
})
export class Tab3Page {
  @ViewChild(IonContent) private content?: IonContent;

  isDarkMode = false;
  userFullName = this.authService.userFullName;

  constructor(
    private router: Router,
    private authService: AuthService
  ) {
    this.isDarkMode = document.documentElement.classList.contains('ion-palette-dark');
  }

  onModeToggle(isEnabled: boolean) {
    this.isDarkMode = isEnabled;
    this.applyTheme(isEnabled);
  }

  private applyTheme(isDarkMode: boolean) {
    document.documentElement.classList.toggle('ion-palette-dark', isDarkMode);
  }

  async logout() {
    await this.authService.logout();
    this.router.navigate(['/login'], { replaceUrl: true });
  }

  async doRefresh(ev: CustomEvent) {
    await this.authService.refreshProfileFromServer();
    (ev.target as HTMLIonRefresherElement).complete();
    requestAnimationFrame(() => {
      void this.content?.scrollToTop(0);
    });
  }
}
