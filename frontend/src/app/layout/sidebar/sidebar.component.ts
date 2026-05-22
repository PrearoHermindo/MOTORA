import { Component, inject } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { CommonModule } from '@angular/common';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-sidebar',
  standalone: true,
  imports: [RouterLink, RouterLinkActive, CommonModule],
  template: `
    <aside class="sidenav">
      <div class="brand">
        <div class="brand-mark">M</div>
        <div>
          <div class="brand-name">MOTORA</div>
          <div class="brand-tag">FRETE PRICING</div>
        </div>
      </div>

      <div class="nav-section-label">Operação</div>

      <a routerLink="/dashboard" routerLinkActive="active" class="nav-item">
        <span class="nav-icon">
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
            <rect x="2" y="2" width="5" height="5" rx="1" stroke="currentColor" stroke-width="1.4"/>
            <rect x="9" y="2" width="5" height="5" rx="1" stroke="currentColor" stroke-width="1.4"/>
            <rect x="2" y="9" width="5" height="5" rx="1" stroke="currentColor" stroke-width="1.4"/>
            <rect x="9" y="9" width="5" height="5" rx="1" stroke="currentColor" stroke-width="1.4"/>
          </svg>
        </span>
        <span>Dashboard</span>
      </a>

      <a routerLink="/pricing/simple" routerLinkActive="active" class="nav-item">
        <span class="nav-icon">
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
            <rect x="2.5" y="2" width="11" height="12" rx="1.5" stroke="currentColor" stroke-width="1.4"/>
            <path d="M5 5h6M5 8h2M9 8h2M5 11h2M9 11h2" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/>
          </svg>
        </span>
        <span>Simulação Simples</span>
      </a>

      <a routerLink="/pricing/advanced" routerLinkActive="active" class="nav-item">
        <span class="nav-icon">
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
            <path d="M2 8l3-5h6l3 5-3 5H5l-3-5z" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round"/>
            <circle cx="8" cy="8" r="1.6" stroke="currentColor" stroke-width="1.4"/>
          </svg>
        </span>
        <span>Simulação Avançada</span>
      </a>

      <a routerLink="/freights" routerLinkActive="active" class="nav-item">
        <span class="nav-icon">
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
            <circle cx="8" cy="8" r="6" stroke="currentColor" stroke-width="1.4"/>
            <path d="M8 4v4l3 2" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/>
          </svg>
        </span>
        <span>Histórico</span>
      </a>

      <a routerLink="/vehicles" routerLinkActive="active" class="nav-item">
        <span class="nav-icon">
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
            <rect x="1" y="5" width="8" height="6" rx="1" stroke="currentColor" stroke-width="1.4"/>
            <path d="M9 7h3l2 2v2H9" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round"/>
            <circle cx="4" cy="12" r="1.4" stroke="currentColor" stroke-width="1.4"/>
            <circle cx="11.5" cy="12" r="1.4" stroke="currentColor" stroke-width="1.4"/>
          </svg>
        </span>
        <span>Veículos</span>
      </a>

      <div class="nav-section-label">Conta</div>
      <button class="nav-item" (click)="logout()">
        <span class="nav-icon">
          <svg width="14" height="14" viewBox="0 0 16 16" fill="none">
            <path d="M6 3H3a1 1 0 00-1 1v8a1 1 0 001 1h3M10 11l3-3-3-3M13 8H6" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/>
          </svg>
        </span>
        <span>Sair</span>
      </button>

      <div class="sidenav-footer">
        <div class="user-card">
          <div class="user-avatar">{{ initials() }}</div>
          <div class="user-info">
            <div class="user-name">{{ auth.currentUser()?.name }}</div>
            <div class="user-meta">FROTISTA · PRO</div>
          </div>
        </div>
      </div>
    </aside>
  `,
})
export class SidebarComponent {
  auth = inject(AuthService);

  logout() {
    this.auth.logout();
  }

  initials() {
    const name = this.auth.currentUser()?.name ?? '';
    return name.split(' ').slice(0, 2).map(n => n[0]).join('').toUpperCase();
  }
}
