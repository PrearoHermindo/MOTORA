import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-topbar',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="topbar">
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
}
