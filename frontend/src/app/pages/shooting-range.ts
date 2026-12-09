import { Component } from '@angular/core';

@Component({
  selector: 'app-shooting-range',
  template: `
    <section class="coming-soon bg-black bg-texture">
      <div class="glow"></div>
      <div class="coming-soon-inner">
        <span class="badge">Booking Coming Soon</span>
        <h1>Range Booking<br />Is Being Loaded.</h1>
        <p class="lead">
          Online scheduling for live-fire shooting range sessions is on its way. In the meantime, reach out
          directly and we'll lock in your date and time.
        </p>
        <div class="hero-actions" style="justify-content:center;">
          <a href="mailto:info@balticactual.com" class="btn btn-solid">Email To Book</a>
          <a href="https://www.instagram.com/baltic_actual/" target="_blank" rel="noopener" class="btn btn-outline">Message On Instagram</a>
        </div>

        <div class="contact-box">
          <p>
            <strong>Booking a session</strong>Tell us your preferred date, group size, and experience level —
            we'll confirm availability directly.
          </p>
          <a href="mailto:info@balticactual.com" class="btn btn-outline" style="padding:12px 22px;">Email Us</a>
        </div>
      </div>
    </section>
  `,
})
export class ShootingRangePage {}
