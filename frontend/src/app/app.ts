import { Component, HostListener, computed, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { filter, map, tap } from 'rxjs';
import { AuthService } from './core/api';
import { CartService } from './core/cart';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  templateUrl: './app.html',
})
export class App {
  readonly year = new Date().getFullYear();
  readonly scrolled = signal(false);
  readonly menuOpen = signal(false);
  readonly cart = inject(CartService);

  private auth = inject(AuthService);
  private router = inject(Router);
  private url = toSignal(
    this.router.events.pipe(
      filter((e) => e instanceof NavigationEnd),
      map((e) => e.urlAfterRedirects),
      // a new page may not fire a scroll event, so look again once it is drawn
      tap(() => setTimeout(() => this.onScroll())),
    ),
    { initialValue: '' },
  );
  /** Recolours the navbar while a logged-in admin is inside the admin panel. */
  readonly adminMode = computed(() => !!this.auth.username() && /^\/admin(\/|\?|$)/.test(this.url()));

  private readonly section = signal<'home' | 'about' | 'gallery'>('home');
  /** The part of the home page being read, underlined in the navbar; null on other pages. */
  readonly homeSection = computed(() => (/^\/([?#]|$)/.test(this.url()) ? this.section() : null));

  @HostListener('window:scroll')
  onScroll() {
    this.scrolled.set(window.scrollY > 40);
    // a section counts once its top has passed the upper part of the screen
    const reached = (id: string) =>
      (document.getElementById(id)?.getBoundingClientRect().top ?? Infinity) <= window.innerHeight * 0.4;
    this.section.set(reached('gallery') ? 'gallery' : reached('about') ? 'about' : 'home');
  }

  async logout() {
    this.closeMenu();
    await this.auth.logout();
    await this.router.navigateByUrl('/admin/login');
  }

  toggleMenu() {
    this.menuOpen.update((v) => !v);
  }

  closeMenu() {
    this.menuOpen.set(false);
  }
}
