import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-notification-settings',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="settings">
      <h1>Bildirim Ayarları</h1>
      <form>
        <label class="row">
          <span>E-posta bildirimleri</span>
          <input type="checkbox" [(ngModel)]="email" name="email" />
        </label>
        <label class="row">
          <span>Anlık bildirimler</span>
          <input type="checkbox" [(ngModel)]="push" name="push" />
        </label>
        <label class="row">
          <span>Sistem bildirimleri</span>
          <input type="checkbox" [(ngModel)]="system" name="system" />
        </label>
      </form>
    </div>
  `,
  styles: [
    `
    .settings { padding: 1rem; }
    .row { display: flex; align-items: center; gap: .5rem; margin: .5rem 0; }
    `,
  ],
})
export class NotificationSettingsComponent {
  email = true;
  push = true;
  system = true;
}


