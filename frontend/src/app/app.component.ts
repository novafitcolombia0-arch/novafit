import { Component, inject, signal } from '@angular/core';
import { NavigationEnd, Router, RouterLink, RouterOutlet } from '@angular/router';
import { toSignal } from '@angular/core/rxjs-interop';
import { filter, map } from 'rxjs';
import { NavbarComponent } from './shared/navbar/navbar.component';
import { FooterComponent } from './shared/footer/footer.component';
import { MaintenanceComponent } from './shared/maintenance/maintenance.component';
import { ApiService } from './services/api.service';
import { AuthService } from './services/auth.service';

@Component({
    selector: 'app-root',
    imports: [RouterOutlet, RouterLink, NavbarComponent, FooterComponent, MaintenanceComponent],
    template: `
    @if (isAdmin()) {
      <router-outlet></router-outlet>
    } @else if (!settingsLoaded()) {
      <!-- Mientras se sabe si la tienda está en mantenimiento no se muestra nada (evita un parpadeo) -->
      <div class="min-h-screen"></div>
    } @else if (maintenance() && !canBypass()) {
      <app-maintenance [message]="maintenanceMessage()" />
    } @else {
      @if (maintenance()) {
        <div class="bg-amber-400 text-nova-dark text-center text-xs font-medium py-2 px-4">
          Tienda en mantenimiento: las clientas no la ven y no pueden comprar. Tú la ves porque tienes sesión en el panel.
          <a routerLink="/admin/configuracion" class="underline ml-1">Desactivar</a>
        </div>
      }
      <app-navbar></app-navbar>
      <main class="min-h-screen">
        <router-outlet></router-outlet>
      </main>
      <app-footer></app-footer>
    }
  `
})
export class AppComponent {
  private router = inject(Router);
  private auth = inject(AuthService);

  private currentUrl = toSignal(
    this.router.events.pipe(
      filter(e => e instanceof NavigationEnd),
      map(() => this.router.url)
    ),
    { initialValue: location.pathname }
  );

  // El panel de administración tiene su propio menú lateral y nunca se bloquea
  isAdmin = () => this.currentUrl().startsWith('/admin');

  readonly settingsLoaded = signal(false);
  readonly maintenance = signal(false);
  readonly maintenanceMessage = signal('');

  private api = inject(ApiService);

  constructor() {
    this.loadSettings();
    // Al volver del panel a la tienda se leen de nuevo (por si se acaba de activar o desactivar el mantenimiento)
    let wasAdmin = this.isAdmin();
    this.router.events.pipe(filter(e => e instanceof NavigationEnd)).subscribe(() => {
      const admin = this.router.url.startsWith('/admin');
      if (wasAdmin && !admin) this.loadSettings();
      wasAdmin = admin;
    });
  }

  private loadSettings() {
    this.api.getSettings().subscribe({
      next: s => {
        this.maintenance.set(s['maintenanceMode'] === 'true');
        this.maintenanceMessage.set(s['maintenanceMessage'] || '');
        this.settingsLoaded.set(true);
      },
      // Si no se pueden leer los ajustes se muestra la tienda normal
      error: () => this.settingsLoaded.set(true),
    });
  }

  /** Quien tiene sesión en el panel ve la tienda; quien vuelve de pagar ve el resultado de su pedido */
  canBypass() {
    return this.auth.isLoggedIn() || this.currentUrl().startsWith('/pedido/');
  }
}
