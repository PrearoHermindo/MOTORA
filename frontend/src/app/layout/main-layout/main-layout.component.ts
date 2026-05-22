import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { SidebarComponent } from '../sidebar/sidebar.component';

@Component({
  selector: 'app-main-layout',
  standalone: true,
  imports: [RouterOutlet, SidebarComponent],
  template: `
    <div class="app">
      <app-sidebar />
      <div class="main-pane">
        <router-outlet />
      </div>
    </div>
  `,
})
export class MainLayoutComponent {}
