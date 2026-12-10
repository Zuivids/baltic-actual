import { Component, inject } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { LandingContent } from '../core/landing';

@Component({
  selector: 'app-home',
  imports: [RouterLink],
  templateUrl: './home.html',
})
export class HomePage {
  /** Edited in the admin panel; loaded by the route before this page is created. */
  readonly c: LandingContent | null = inject(ActivatedRoute).snapshot.data['content'];
}
