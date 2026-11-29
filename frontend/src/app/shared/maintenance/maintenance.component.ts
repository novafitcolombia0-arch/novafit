import { Component, Input } from '@angular/core';

export const DEFAULT_MAINTENANCE_MESSAGE =
  'Estamos haciendo mejoras en la tienda. Vuelve en un rato para ver lo nuevo.';

/** Pantalla que ven las clientas mientras la tienda está en mantenimiento */
@Component({
  selector: 'app-maintenance',
  template: `
    <div class="min-h-screen bg-nova-dark text-white flex flex-col items-center justify-center px-6 text-center">
      <img src="assets/logo-white.png" alt="Nova FIT" class="h-14 w-auto mb-10">
      <p class="text-xs uppercase tracking-[0.3em] text-nova-sand mb-4">En mantenimiento</p>
      <h1 class="font-display text-3xl md:text-4xl font-bold mb-4">Volvemos muy pronto</h1>
      <p class="max-w-md text-nova-blush whitespace-pre-line">{{ message || defaultMessage }}</p>
      <div class="mt-10 text-sm text-nova-blush space-y-1">
        <p>¿Necesitas ayuda con un pedido?</p>
        <p>
          <a href="https://wa.me/573187016549" target="_blank" rel="noopener" class="underline hover:text-nova-sand">WhatsApp +57 318 701 6549</a>
          ·
          <a href="mailto:novafitcolombia0@gmail.com" class="underline hover:text-nova-sand">novafitcolombia0&#64;gmail.com</a>
        </p>
      </div>
    </div>
  `,
})
export class MaintenanceComponent {
  @Input() message = '';
  readonly defaultMessage = DEFAULT_MAINTENANCE_MESSAGE;
}
