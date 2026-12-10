import { HttpErrorResponse } from '@angular/common/http';
import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import QRCode from 'qrcode';
import { AuthService } from '../core/api';
import { ApiError } from '../core/models';

@Component({
  selector: 'app-admin-login',
  imports: [ReactiveFormsModule],
  styleUrl: './admin.css',
  styles: `
    .qr { display: block; margin: 14px auto; width: 200px; height: 200px; background: #fff; }
    .secret { display: block; margin: 6px 0 4px; text-align: center; letter-spacing: 0.12em; word-break: break-all; color: var(--khaki); }
    .code { text-align: center; font-size: 1.6rem; letter-spacing: 0.4em; }
  `,
  template: `
    <section class="admin-page bg-black bg-texture">
      <div class="container" style="max-width:480px;">
        <span class="eyebrow">Restricted</span>

        @if (step() === 'PASSWORD') {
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
        } @else {
          <h2>{{ step() === 'SETUP' ? 'Set up your authenticator' : 'Enter your code' }}</h2>
          <form class="card" [formGroup]="codeForm" (ngSubmit)="verify()">
            @if (step() === 'SETUP') {
              <p class="muted">Scan this with Google Authenticator, Microsoft Authenticator or a similar app. You only do this once.</p>
              @if (qr()) {
                <img class="qr" [src]="qr()" alt="QR code for the authenticator app" />
              }
              <p class="muted">Or type this key into the app:</p>
              <code class="secret">{{ secret() }}</code>
            }
            <label for="c">6-digit code from the app</label>
            <input id="c" class="code" type="text" inputmode="numeric" maxlength="6" formControlName="code" autocomplete="one-time-code" />
            @if (error()) {
              <p class="error-banner">{{ error() }}</p>
            }
            <div class="actions-row">
              <button class="btn btn-accent" type="submit" [disabled]="codeForm.invalid || busy()">Verify</button>
              <button class="btn btn-outline" type="button" (click)="back()">Back</button>
            </div>
          </form>
        }
      </div>
    </section>
  `,
})
export class AdminLoginPage {
  private auth = inject(AuthService);
  private router = inject(Router);
  private fb = inject(FormBuilder);

  readonly step = signal<'PASSWORD' | 'CODE' | 'SETUP'>('PASSWORD');
  readonly secret = signal('');
  readonly qr = signal('');
  readonly busy = signal(false);
  readonly error = signal('');
  readonly form = this.fb.nonNullable.group({
    username: ['', Validators.required],
    password: ['', Validators.required],
  });
  readonly codeForm = this.fb.nonNullable.group({
    code: ['', [Validators.required, Validators.pattern(/^[0-9]{6}$/)]],
  });

  async submit() {
    if (this.form.invalid) return;
    await this.attempt(async () => {
      const { username, password } = this.form.getRawValue();
      const next = await this.auth.login(username, password);
      if (next.step === 'DONE') {
        await this.router.navigateByUrl('/admin');
        return;
      }
      this.form.controls.password.reset();
      this.step.set(next.step);
      if (next.step === 'SETUP') {
        this.secret.set(next.secret!);
        // drawn here in the browser: the secret is not sent to any QR service
        this.qr.set(await QRCode.toDataURL(next.otpauthUri!, { width: 200, margin: 2 }).catch(() => ''));
      }
    });
  }

  async verify() {
    if (this.codeForm.invalid) return;
    await this.attempt(async () => {
      try {
        await this.auth.verifyCode(this.form.controls.username.value, this.codeForm.controls.code.value);
        await this.router.navigateByUrl('/admin');
      } finally {
        this.codeForm.reset();
      }
    });
  }

  back() {
    this.step.set('PASSWORD');
    this.secret.set('');
    this.qr.set('');
    this.error.set('');
    this.codeForm.reset();
  }

  private async attempt(action: () => Promise<void>) {
    this.busy.set(true);
    this.error.set('');
    try {
      await action();
    } catch (e) {
      const body = (e as HttpErrorResponse).error as ApiError | null;
      this.error.set(body?.message ?? 'Sign-in failed. Try again.');
    } finally {
      this.busy.set(false);
    }
  }
}
