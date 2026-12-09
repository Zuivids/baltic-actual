import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../core/api';

@Component({
  selector: 'app-admin-login',
  imports: [ReactiveFormsModule],
  styleUrl: './admin.css',
  template: `
    <section class="admin-page bg-black bg-texture">
      <div class="container" style="max-width:480px;">
        <span class="eyebrow">Restricted</span>
        <h2>Admin login</h2>
        <form class="card" [formGroup]="form" (ngSubmit)="submit()">
          <label for="u">Username</label>
          <input id="u" type="text" formControlName="username" autocomplete="username" />
          <label for="p">Password</label>
          <input id="p" type="password" formControlName="password" autocomplete="current-password" />
          @if (error()) {
            <p class="error-banner">{{ error() }}</p>
          }
          <div class="actions-row">
            <button class="btn btn-accent" type="submit" [disabled]="form.invalid || busy()">Sign in</button>
          </div>
        </form>
      </div>
    </section>
  `,
})
export class AdminLoginPage {
  private auth = inject(AuthService);
  private router = inject(Router);
  private fb = inject(FormBuilder);

  readonly busy = signal(false);
  readonly error = signal('');
  readonly form = this.fb.nonNullable.group({
    username: ['', Validators.required],
    password: ['', Validators.required],
  });

  async submit() {
    if (this.form.invalid) return;
    this.busy.set(true);
    this.error.set('');
    try {
      const { username, password } = this.form.getRawValue();
      await this.auth.login(username, password);
      await this.router.navigateByUrl('/admin');
    } catch {
      this.error.set('Invalid username or password.');
    } finally {
      this.busy.set(false);
    }
  }
}
