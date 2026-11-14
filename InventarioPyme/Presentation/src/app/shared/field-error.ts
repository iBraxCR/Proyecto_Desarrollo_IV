import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { FieldTree } from '@angular/forms/signals';

@Component({
  selector: 'app-field-error',
  template: `
    @if (message(); as text) {
      <span class="field-error" [id]="errorId()" role="alert">{{ text }}</span>
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class FieldError {
  readonly field = input.required<FieldTree<unknown>>();
  readonly errorId = input.required<string>();

  protected readonly message = computed(() => {
    const state = this.field()();
    if (!state.touched()) {
      return null;
    }
    const [first] = state.errors();
    return first ? (first.message ?? 'Valor inválido.') : null;
  });
}
