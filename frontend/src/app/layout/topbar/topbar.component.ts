import { Component, Input, Output, EventEmitter, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MainLayoutComponent } from '../main-layout/main-layout.component';

@Component({
  selector: 'app-topbar',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="topbar">
      <button class="hamburger-btn" (click)="openSidebar()" aria-label="Menu">
        <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
          <path d="M2 4h14M2 9h14M2 14h14" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/>
        </svg>
      </button>
      <div class="topbar-crumb">
        <span>MOTORA</span>
        <ng-container *ngFor="let c of crumbs">
          <span class="sep">/</span>
          <span>{{ c }}</span>
        </ng-container>
      </div>
      <div class="topbar-status">
        <span *ngIf="showLive" class="live-dot">Cálculos em tempo real</span>
        <ng-content></ng-content>
      </div>
    </div>
  `,
})
export class TopbarComponent {
  @Input() crumbs: string[] = [];
  @Input() showLive = false;

  private layout = inject(MainLayoutComponent, { optional: true });

  openSidebar() {
    this.layout?.sidebarOpen.set(true);
  }
}
