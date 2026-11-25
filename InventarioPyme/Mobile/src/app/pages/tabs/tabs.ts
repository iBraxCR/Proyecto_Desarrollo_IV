import { ChangeDetectionStrategy, Component } from '@angular/core';
import { IonIcon, IonLabel, IonTabBar, IonTabButton, IonTabs } from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import { barcodeOutline, cubeOutline, personCircleOutline, carOutline } from 'ionicons/icons';

@Component({
  selector: 'app-tabs',
  imports: [IonTabs, IonTabBar, IonTabButton, IonIcon, IonLabel],
  template: `
    <ion-tabs>
      <ion-tab-bar slot="bottom" class="tabs">
        <ion-tab-button tab="productos">
          <ion-icon name="cube-outline" aria-hidden="true" />
          <ion-label>Productos</ion-label>
        </ion-tab-button>
        <ion-tab-button tab="escanear" class="escanear">
          <span class="circulo"><ion-icon name="barcode-outline" aria-hidden="true" /></span>
          <ion-label>Código</ion-label>
        </ion-tab-button>
        <ion-tab-button tab="envios">
          <ion-icon name="car-outline" aria-hidden="true" />
          <ion-label>Envíos</ion-label>
        </ion-tab-button>
        <ion-tab-button tab="cuenta">
          <ion-icon name="person-circle-outline" aria-hidden="true" />
          <ion-label>Cuenta</ion-label>
        </ion-tab-button>
      </ion-tab-bar>
    </ion-tabs>
  `,
  styles: `
    .tabs {
      --border: 0;
      height: calc(4.25rem + env(safe-area-inset-bottom));
      padding-top: 0.25rem;
    }
    ion-tab-button {
      --ripple-color: transparent;
      font-weight: 600;
      letter-spacing: 0;
    }
    ion-tab-button ion-label {
      font-size: 0.7rem;
      margin-top: 0.25rem;
    }
    ion-tab-button ion-icon {
      font-size: 1.4rem;
    }
    ion-tab-button.tab-selected ion-icon {
      color: var(--signal);
    }
    .circulo {
      display: grid;
      place-items: center;
      width: 2.6rem;
      height: 2.6rem;
      margin-top: -0.2rem;
      border-radius: 50%;
      background: var(--signal);
      color: oklch(18% 0.02 50);
    }
    .escanear .circulo ion-icon {
      font-size: 1.35rem;
      color: inherit;
    }
    .escanear ion-label {
      margin-top: 0.1rem;
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TabsPage {
  constructor() {
    addIcons({ cubeOutline, barcodeOutline, carOutline, personCircleOutline });
  }
}
