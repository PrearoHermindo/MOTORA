import { Component, inject, OnInit, signal } from '@angular/core';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { TopbarComponent } from '../../layout/topbar/topbar.component';
import { FreightService } from '../../core/services/freight.service';
import { AuthService } from '../../core/services/auth.service';
import { Freight } from '../../core/models/freight.model';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, TopbarComponent],
  template: `
    <app-topbar [crumbs]="['Dashboard']">
      <button class="btn primary" (click)="router.navigate(['/pricing/advanced'])">
        + Nova simulação
      </button>
    </app-topbar>

    <div class="page bg-grid">
      <div class="page-head">
        <div>
          <div class="page-h">Olá, {{ firstName() }}.</div>
          <div class="page-sub">Aqui está um resumo da sua operação.</div>
        </div>
      </div>

      <!-- Quick start -->
      <div class="dash-grid" style="margin-bottom: 18px">
        <div class="hero-card">
          <div class="hero-eyebrow">▸ MOTORA / SIMULADOR DE FRETE</div>
          <div class="hero-title">Precifique cada operação com clareza cirúrgica.</div>
          <div class="hero-sub">
            Combine custo fixo, CAPEX, variáveis e impostos em tempo real.
            Salve cenários, compare propostas e decida com a margem na mão.
          </div>
          <div class="qs-grid">
            <div class="qs-card" (click)="router.navigate(['/pricing/simple'])">
              <div class="qs-title">Simulação Simples</div>
              <div class="qs-desc">Cálculo rápido com poucos parâmetros · ideal para cotação ao vivo.</div>
            </div>
            <div class="qs-card" (click)="router.navigate(['/pricing/advanced'])">
              <div class="qs-title">Simulação Avançada</div>
              <div class="qs-desc">Motorista, CAPEX, variáveis · resultado por viagem, mês, m³ e km.</div>
            </div>
          </div>
        </div>

        <div class="hero-card" style="background: var(--surface)">
          <div class="hero-eyebrow" style="color: var(--text3)">▸ RESUMO</div>
          <div class="hero-title" style="font-size: 18px; margin: 6px 0 14px">Operações salvas</div>
          <div style="display: flex; flex-direction: column; gap: 14px">
            <div class="stat-line">
              <div>
                <div class="stat-label">Total de simulações</div>
                <div class="stat-val">{{ freights().length }}</div>
              </div>
            </div>
            <div class="stat-line">
              <div>
                <div class="stat-label">Simulações avançadas</div>
                <div class="stat-val">{{ countAdvanced() }}</div>
              </div>
            </div>
            <div class="stat-line">
              <div>
                <div class="stat-label">Simulações simples</div>
                <div class="stat-val">{{ freights().length - countAdvanced() }}</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Recent freights -->
      <div class="card">
        <div class="card-head">
          <div class="card-head-title">Simulações Recentes</div>
          <button class="btn ghost" (click)="router.navigate(['/freights'])">Ver tudo →</button>
        </div>
        <div class="card-body">
          <table class="table" style="margin: -16px">
            <thead>
              <tr>
                <th>Operação</th>
                <th>Tipo</th>
                <th style="text-align: right">Fat. Bruto</th>
                <th style="text-align: right">Lucro %</th>
              </tr>
            </thead>
            <tbody>
              <tr *ngFor="let f of freights().slice(0, 5)" class="row-link"
                  (click)="router.navigate(['/freights'])">
                <td>
                  <div class="desc">{{ f.description }}</div>
                  <div class="desc-sub">{{ f.createdAt | date:'dd/MM/yyyy' }}</div>
                </td>
                <td>
                  <span [class]="f.type === 'AVANCADO' ? 'badge badge-acc' : 'badge badge-blue'">
                    {{ f.type === 'AVANCADO' ? 'Avançada' : 'Simples' }}
                  </span>
                </td>
                <td class="num">{{ fmtBRL(f.result?.grossRevenue) }}</td>
                <td class="num">
                  <span [style.color]="profitColor(f.result?.netProfitPct)">
                    {{ fmtPct(f.result?.netProfitPct) }}
                  </span>
                </td>
              </tr>
              <tr *ngIf="freights().length === 0">
                <td colspan="4" style="text-align:center; color: var(--text3); padding: 24px">
                  Nenhuma simulação salva ainda. Comece pela Simulação Avançada.
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  `,
})
export class DashboardComponent implements OnInit {
  router = inject(Router);
  auth = inject(AuthService);
  private freightService = inject(FreightService);

  freights = signal<Freight[]>([]);

  ngOnInit() {
    this.freightService.getAll().subscribe(list => this.freights.set(list));
  }

  firstName() {
    return this.auth.currentUser()?.name?.split(' ')[0] ?? '';
  }

  countAdvanced() {
    return this.freights().filter(f => f.type === 'AVANCADO').length;
  }

  fmtBRL(v?: number) {
    if (!v) return '—';
    return v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
  }

  fmtPct(v?: number) {
    if (v == null) return '—';
    return (v * 100).toFixed(1).replace('.', ',') + '%';
  }

  profitColor(v?: number) {
    if (!v) return 'var(--text2)';
    if (v >= 0.08) return 'var(--success)';
    if (v >= 0.04) return 'var(--warn)';
    return 'var(--danger)';
  }
}
