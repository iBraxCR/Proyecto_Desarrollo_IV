import { ChangeDetectionStrategy, Component, computed, inject, input, OnInit, signal } from '@angular/core';
import { form, FormField, maxLength, minLength, required, submit } from '@angular/forms/signals';
import { Router, RouterLink } from '@angular/router';
import { toApiError } from '../../core/api.service';
import { FieldError } from '../../shared/field-error';
import { erroresDelServidor } from '../../shared/server-errors';
import { CategoriasService } from './categorias.service';

interface CategoriaModel {
  nombre: string;
  descripcion: string;
}

@Component({
  selector: 'app-categoria-form',
  imports: [FormField, FieldError, RouterLink],
  templateUrl: './categoria-form.html',
  styleUrl: '../clientes/cliente-form.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CategoriaFormPage implements OnInit {
  private readonly service = inject(CategoriasService);
  private readonly router = inject(Router);

  readonly id = input<string>();

  protected readonly isEdit = computed(() => this.id() !== undefined);
  protected readonly loading = signal(false);
  protected readonly serverError = signal<string | null>(null);
  protected readonly nombreActual = signal<string | null>(null);

  private readonly model = signal<CategoriaModel>({ nombre: '', descripcion: '' });
  protected readonly f = form(this.model, (c) => {
    required(c.nombre, { message: 'El nombre es obligatorio.' });
    minLength(c.nombre, 2, { message: 'Mínimo 2 caracteres.' });
    maxLength(c.nombre, 80, { message: 'Máximo 80 caracteres.' });
    maxLength(c.descripcion, 255, { message: 'Máximo 255 caracteres.' });
  });

  async ngOnInit(): Promise<void> {
    if (!this.isEdit()) return;
    const id = Number(this.id());
    if (!Number.isInteger(id) || id < 1) {
      void this.router.navigate(['/categorias']);
      return;
    }

    this.loading.set(true);
    try {
      const categoria = await this.service.get(id);
      this.nombreActual.set(categoria.nombre);
      this.model.set({ nombre: categoria.nombre, descripcion: categoria.descripcion ?? '' });
    } catch (error) {
      this.serverError.set(toApiError(error).message);
    } finally {
      this.loading.set(false);
    }
  }

  protected async onSubmit(event: Event): Promise<void> {
    event.preventDefault();
    this.serverError.set(null);

    await submit(this.f, async () => {
      const { nombre, descripcion } = this.model();
      const payload = { nombre: nombre.trim(), descripcion: descripcion.trim() || null };
      try {
        if (this.isEdit()) {
          await this.service.update(Number(this.id()), payload);
        } else {
          await this.service.create(payload);
        }
        await this.router.navigate(['/categorias']);
        return undefined;
      } catch (error) {
        return erroresDelServidor(this.f, toApiError(error), (msg) => this.serverError.set(msg));
      }
    });
  }
}
