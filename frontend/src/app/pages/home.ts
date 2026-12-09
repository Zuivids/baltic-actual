import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-home',
  imports: [RouterLink],
  templateUrl: './home.html',
})
export class HomePage {
  // files in /images (project root); add more here to extend the gallery
  readonly gallery = ['ig-1.jpg', 'ig-2.jpg', 'ig-4.jpg', 'ig-5.jpg', 'ig-6.jpg'];
}
