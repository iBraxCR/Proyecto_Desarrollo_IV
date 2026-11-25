import { CurrencyPipe, DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, inject, input, resource, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { toApiError } from '../../core/api.service';
import { AuthService } from '../../core/auth.service';
import { claseEstado } from '../envios/estados';
import { VentasService } from './ventas.service';

@Component({
  selector: 'app-venta-detalle',
  imports: [RouterLink, CurrencyPipe, DatePipe],
  templateUrl: './venta-detalle.html',
  styleUrl: './venta-detalle.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class VentaDetallePage {
  private readonly service = inject(VentasService);
  private readonly auth = inject(AuthService);

  readonly id = input.required<string>();
  readonly nueva = input<string>();

  protected readonly confirmando = signal(false);
  protected readonly anulando = signal(false);
  protected readonly errorAccion = signal<string | null>(null);
  protected readonly anuladaAhora = signal(false);

  protected readonly venta = resource({
    params: () => Number(this.id()),
    loader: ({ params }) => this.service.get(params),
  });

  protected readonly error = computed(() => {
    const err = this.venta.error();
    return err ? toApiError(err).message : null;
  });

  protected readonly claseEstado = claseEstado;
  protected readonly puedeAnular = computed(
    () => this.auth.hasRole('Admin', 'Vendedor') && this.venta.value()?.estado !== 'Anulada',
  );
  // si la venta se puede anular tambien se puede mandar
  protected readonly puedeEnviar = this.puedeAnular;

  protected async anular(): Promise<void> {
    this.anulando.set(true);
    this.errorAccion.set(null);
    try {
      const venta = await this.service.anular(Number(this.id()));
      this.venta.set(venta);
      this.anuladaAhora.set(true);
    } catch (err) {
      this.errorAccion.set(toApiError(err).message);
    } finally {
      this.anulando.set(false);
      this.confirmando.set(false);
    }
  }

  protected imprimir(): void {
    window.print();
  }
}
