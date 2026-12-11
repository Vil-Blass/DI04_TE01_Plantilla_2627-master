import { Component, OnDestroy, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import {
  IonApp,
  IonButton,
  IonCard,
  IonCardContent,
  IonCardHeader,
  IonCardTitle,
  IonContent,
  IonInput,
  IonRouterOutlet,
  IonSpinner,
  IonText,
} from '@ionic/angular/standalone';
import { Auth, onAuthStateChanged, signInWithEmailAndPassword } from '@angular/fire/auth';
import { Unsubscribe, User } from 'firebase/auth';

@Component({
  selector: 'app-root',
  templateUrl: 'app.component.html',
  imports: [
    FormsModule,
    IonApp,
    IonButton,
    IonCard,
    IonCardContent,
    IonCardHeader,
    IonCardTitle,
    IonContent,
    IonInput,
    IonRouterOutlet,
    IonSpinner,
    IonText,
  ],
})
export class AppComponent implements OnDestroy {
  private auth = inject(Auth);
  private stopAuthListener: Unsubscribe;

  authReady = signal(false);
  user = signal<User | null>(null);
  email = '';
  password = '';
  signingIn = signal(false);
  loginError = signal('');

  constructor() {
    this.stopAuthListener = onAuthStateChanged(
      this.auth,
      user => {
        this.user.set(user);
        this.authReady.set(true);
      },
      error => {
        console.error('Error al comprobar la sesión:', error);
        this.loginError.set('No se pudo comprobar la sesión. Inténtalo de nuevo.');
        this.authReady.set(true);
      },
    );
  }

  async iniciarSesion(): Promise<void> {
    this.loginError.set('');
    if (!this.email.trim() || !this.password) {
      this.loginError.set('Introduce tu correo y contraseña.');
      return;
    }

    this.signingIn.set(true);
    try {
      await signInWithEmailAndPassword(this.auth, this.email.trim(), this.password);
      this.password = '';
    } catch (error) {
      console.error('Error al autenticar:', error);
      this.loginError.set(
        'No se pudo iniciar sesión. Comprueba tus credenciales y que el acceso por correo y contraseña esté habilitado en Firebase.',
      );
    } finally {
      this.signingIn.set(false);
    }
  }

  ngOnDestroy(): void {
    this.stopAuthListener();
  }
}
