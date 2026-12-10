import { HttpErrorResponse } from '@angular/common/http';
import { Component, inject, input, signal } from '@angular/core';
import { FormControl } from '@angular/forms';
import { AdminApi } from '../core/api';
import { ApiError } from '../core/models';

/** Shows the current picture and replaces it with an uploaded one. */
@Component({
  selector: 'app-image-field',
  template: `
    <div class="preview" [style.background-image]="'url(' + control().value + ')'"></div>
    <label class="upload">
      {{ busy() ? 'Uploading…' : 'Change picture' }}
      <input type="file" accept="image/jpeg,image/png,image/webp" (change)="upload($event)" [disabled]="busy()" />
    </label>
    @if (error()) {
      <div class="error">{{ error() }}</div>
    }
  `,
  styles: `
    .preview { aspect-ratio: 16 / 10; background: var(--bg-black) center / cover no-repeat; border: 1px solid var(--border); }
    .upload {
      display: block; margin-top: 10px; padding: 10px; text-align: center; cursor: pointer;
      border: 1px dashed var(--khaki-dim); color: var(--khaki);
      font-family: var(--font-head); font-size: 0.75rem; letter-spacing: 0.14em; text-transform: uppercase;
    }
    .upload:hover, .upload:focus-within { background: var(--olive); }
    input { position: absolute; width: 1px; height: 1px; opacity: 0; }
    .error { color: var(--danger); font-size: 0.8rem; margin-top: 6px; }
  `,
})
export class ImageField {
  readonly control = input.required<FormControl<string>>();
  private api = inject(AdminApi);
  readonly busy = signal(false);
  readonly error = signal('');

  async upload(ev: Event) {
    const field = ev.target as HTMLInputElement;
    const file = field.files?.[0];
    field.value = '';
    if (!file) return;
    this.busy.set(true);
    this.error.set('');
    try {
      this.control().setValue((await this.api.upload(file)).url);
      this.control().markAsDirty();
    } catch (e) {
      this.error.set(((e as HttpErrorResponse).error as ApiError | undefined)?.message ?? 'Upload failed.');
    } finally {
      this.busy.set(false);
    }
  }
}
