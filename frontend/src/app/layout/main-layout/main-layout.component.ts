import { Component, signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { CommonModule } from '@angular/common';
import { SidebarComponent } from '../sidebar/sidebar.component';

@Component({
  selector: 'app-main-layout',
  standalone: true,
  imports: [RouterOutlet, SidebarComponent, CommonModule],
  template: `
    <div class="app">
      <app-sidebar [class.sidebar-open]="sidebarOpen()" />
      <div [class]="'sidebar-overlay' + (sidebarOpen() ? '' : ' hidden')" (click)="sidebarOpen.set(false)"></div>
      <div class="main-pane">
        <router-outlet />
      </div>
    </div>
  `,
})
export class MainLayoutComponent {
  sidebarOpen = signal(false);
}
