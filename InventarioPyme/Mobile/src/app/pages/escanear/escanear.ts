import { ChangeDetectionStrategy, Component, ElementRef, inject, signal, viewChild } from '@angular/core';
import { Router } from '@angular/router';
import { IonContent, IonHeader, IonTitle, IonToolbar } from '@ionic/angular/standalone';
import { toApiError } from '../../core/api.service';
import { DatosService } from '../../core/datos.service';

// se busca el producto escribiendo el codigo de barras o el SKU (sin camara)
@Component({
  selector: 'app-escanear',
  imports: [IonHeader, IonToolbar, IonTitle, IonContent],
  templateUrl: './escanear.html',
  styleUrl: './escanear.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class EscanearPage {
  private readonly datos = inject(DatosService);
  private readonly router = inject(Router);
  private readonly campo = viewChild.required<ElementRef<HTMLInputElement>>('campo');

  protected readonly buscando = signal(false);
  protected readonly noEncontrado = signal<string | null>(null);
  protected readonly error = signal<string | null>(null);
  protected readonly codigo = signal('');

  // al entrar a la pestaña el cursor queda listo para escribir
  ionViewDidEnter(): void {
    this.campo().nativeElement.focus();
  }

  protected async buscar(event: Event): Promise<void> {
    event.preventDefault();
    const codigo = this.codigo().trim();
    if (!codigo || this.buscando()) return;

    this.buscando.set(true);
    this.noEncontrado.set(null);
    this.error.set(null);
    try {
      const producto = await this.datos.porCodigo(codigo);
      if (producto) {
        this.codigo.set('');
        await this.router.navigate(['/productos', producto.id]);
      } else {
        this.noEncontrado.set(codigo);
      }
    } catch (err) {
      this.error.set(toApiError(err).message);
    } finally {
      this.buscando.set(false);
    }
  }
}
