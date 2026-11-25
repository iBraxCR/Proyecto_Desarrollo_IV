import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { IonContent, IonHeader, IonTitle, IonToolbar } from '@ionic/angular/standalone';
import { AuthService } from '../../core/auth.service';
import { ServidorService } from '../../core/servidor.service';

const QUE_HACE: Record<string, string> = {
  Admin: 'Puede ver todo, registrar movimientos y despachar envíos.',
  Bodega: 'Registra entradas y salidas, despacha envíos y confirma entregas.',
  Vendedor: 'Puede consultar productos, stock y el estado de los envíos.',
};

@Component({
  selector: 'app-cuenta',
  imports: [IonHeader, IonToolbar, IonTitle, IonContent],
  template: `
    <ion-header class="ion-no-border">
      <ion-toolbar class="barra"><ion-title>Cuenta</ion-title></ion-toolbar>
    </ion-header>
    <ion-content class="pagina">
      <div class="hueco">
        <section class="tarjeta persona">
          <span class="inicial" aria-hidden="true">{{ iniciales() }}</span>
          <div>
            <h2>{{ auth.usuario()?.nombre_completo }}</h2>
            <p class="mono correo">{{ auth.usuario()?.email }}</p>
          </div>
        </section>

        <dl class="datos">
          <div>
            <dt class="eyebrow">Rol</dt>
            <dd>
              <strong>{{ auth.rol() }}</strong> · {{ queHace() }}
            </dd>
          </div>
          <div>
            <dt class="eyebrow">Servidor</dt>
            <dd class="mono">{{ servidor.direccion() || 'este mismo sitio' }}</dd>
          </div>
        </dl>

        <button type="button" class="boton boton-peligro boton-ancho" (click)="auth.salir()">
          Cerrar sesión
        </button>
      </div>
    </ion-content>
  `,
  styles: `
    .persona {
      display: flex;
      align-items: center;
      gap: 1rem;
      padding: 1.1rem;
    }
    .inicial {
      display: grid;
      place-items: center;
      flex: none;
      width: 3.25rem;
      height: 3.25rem;
      border-radius: 50%;
      background: var(--ink);
      color: var(--paper);
      font-weight: 700;
    }
    .correo {
      font-size: 0.8rem;
      color: var(--ink-3);
      margin-top: 0.2rem;
      word-break: break-all;
    }
    .datos {
      margin: 1.5rem 0;
      display: grid;
      gap: 1.1rem;
    }
    .datos dd {
      margin: 0.35rem 0 0;
      color: var(--ink-2);
      line-height: 1.45;
    }
    .datos strong {
      color: var(--ink);
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CuentaPage {
  protected readonly auth = inject(AuthService);
  protected readonly servidor = inject(ServidorService);

  protected readonly iniciales = computed(() =>
    (this.auth.usuario()?.nombre_completo ?? '?')
      .split(' ')
      .slice(0, 2)
      .map((p) => p[0])
      .join(''),
  );
  protected readonly queHace = computed(() => QUE_HACE[this.auth.rol() ?? ''] ?? '');
}
