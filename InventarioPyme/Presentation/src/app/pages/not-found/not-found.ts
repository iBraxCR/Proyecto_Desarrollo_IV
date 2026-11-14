import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-not-found',
  imports: [RouterLink],
  template: `
    <main class="nf">
      <p class="mono code">Error 404</p>
      <h1>No encontramos esta página.</h1>
      <a routerLink="/" class="btn btn-primary">Volver al inicio</a>
    </main>
  `,
  styles: `
    .nf { min-height: 100dvh; display: grid; place-content: center; justify-items: start; gap: 1.25rem; padding: 1.5rem; max-width: 40rem; margin: 0 auto; }
    .code { color: var(--signal-ink); font-size: var(--text-sm); }
    h1 { font-size: clamp(2rem, 1.4rem + 3vw, 3.5rem); font-weight: 800; letter-spacing: -0.04em; }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class NotFoundPage {}
