import { Component, inject, OnInit, signal } from '@angular/core';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { TopbarComponent } from '../../layout/topbar/topbar.component';
import { FreightService } from '../../core/services/freight.service';
import { Freight } from '../../core/models/freight.model';

@Component({
  selector: 'app-freights',
  standalone: true,
  imports: [CommonModule, FormsModule, TopbarComponent],
  styles: [`
    .detail-overlay {
      position: fixed; inset: 0; background: rgba(0,0,0,0.45);
      display: flex; align-items: flex-start; justify-content: flex-end;
      z-index: 200; padding: 0;
    }
    .detail-panel {
      background: var(--surface); border-left: 1px solid var(--border);
      width: 420px; height: 100vh; overflow-y: auto;
      display: flex; flex-direction: column;
      animation: slideIn .18s ease;
    }
    @keyframes slideIn { from { transform: translateX(40px); opacity: 0; } to { transform: none; opacity: 1; } }
    .detail-header {
      position: sticky; top: 0; background: var(--surface);
      border-bottom: 1px solid var(--border);
      padding: 14px 16px; display: flex; align-items: flex-start; justify-content: space-between; gap: 12px;
      z-index: 1;
    }
    .detail-title { font-size: 13px; font-weight: 600; color: var(--text1); line-height: 1.35; }
    .detail-meta { font-size: 11px; color: var(--text3); margin-top: 2px; }
    .close-btn {
      flex-shrink: 0; background: none; border: none; cursor: pointer;
      color: var(--text3); padding: 2px; line-height: 1;
    }
    .close-btn:hover { color: var(--text1); }
    .detail-body { padding: 16px; display: flex; flex-direction: column; gap: 16px; }
    .d-hero {
      background: var(--surface2); border: 1px solid var(--border);
      border-radius: var(--r-sm); padding: 14px 16px; text-align: center;
    }
    .d-hero-label { font-size: 10px; letter-spacing: .06em; text-transform: uppercase; color: var(--text3); }
    .d-hero-val { font-size: 26px; font-weight: 700; color: var(--accent); margin: 4px 0 2px; }
    .d-hero-sub { font-size: 11.5px; color: var(--text2); }
    .d-block { display: flex; flex-direction: column; gap: 0; }
    .d-block-head {
      font-size: 10px; letter-spacing: .06em; text-transform: uppercase;
      color: var(--text3); padding: 0 0 6px; border-bottom: 1px solid var(--border); margin-bottom: 2px;
    }
    .d-row {
      display: flex; justify-content: space-between; align-items: center;
      padding: 5px 0; border-bottom: 1px solid var(--border-subtle, var(--border));
      font-size: 12.5px;
    }
    .d-row:last-child { border-bottom: none; }
    .d-row.hi { background: color-mix(in srgb, var(--accent) 6%, transparent); margin: 0 -4px; padding: 5px 4px; border-radius: 3px; border-bottom: none; }
    .d-row.hi-warn { background: color-mix(in srgb, var(--warn) 8%, transparent); margin: 0 -4px; padding: 5px 4px; border-radius: 3px; border-bottom: none; }
    .d-row.hi-green { background: color-mix(in srgb, var(--success) 8%, transparent); margin: 0 -4px; padding: 5px 4px; border-radius: 3px; border-bottom: none; }
    .d-lbl { color: var(--text2); }
    .d-val { font-family: var(--font-mono); font-weight: 500; color: var(--text1); }
    .d-val.acc { color: var(--accent); }
    .d-val.warn { color: var(--warn); }
    .d-val.green { color: var(--success); }
    .d-val.big { font-size: 13px; font-weight: 700; }
    .row-clickable { cursor: pointer; }
    .row-clickable:hover td { background: var(--surface2); }
  `],
  template: `
    <app-topbar [crumbs]="['Histórico']">
      <button class="btn primary" (click)="router.navigate(['/pricing/advanced'])">+ Nova simulação</button>
    </app-topbar>

    <div class="page">
      <div class="page-head">
        <div>
          <div class="page-h">Histórico de Fretes</div>
          <div class="page-sub">{{ freights().length }} simulações salvas · ordenadas por data</div>
        </div>
      </div>

      <div class="filter-row">
        <div class="search">
          <svg width="14" height="14" viewBox="0 0 16 16" fill="none">
            <circle cx="7" cy="7" r="4.5" stroke="currentColor" stroke-width="1.4"/>
            <path d="M10.5 10.5L14 14" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/>
          </svg>
          <input placeholder="Buscar por operação..." [(ngModel)]="search" />
        </div>
        <div [class]="'chip ' + (filter === 'todos' ? 'active' : '')" (click)="filter = 'todos'">
          Todos · {{ freights().length }}
        </div>
        <div [class]="'chip ' + (filter === 'avancado' ? 'active' : '')" (click)="filter = 'avancado'">
          Avançada · {{ countByType('AVANCADO') }}
        </div>
        <div [class]="'chip ' + (filter === 'simples' ? 'active' : '')" (click)="filter = 'simples'">
          Simples · {{ countByType('SIMPLES') }}
        </div>
      </div>

      <div class="table-wrap">
        <table class="table">
          <thead>
            <tr>
              <th style="width: 32%">Operação</th>
              <th>Tipo</th>
              <th>Data</th>
              <th style="text-align: right">Fat. Bruto</th>
              <th style="text-align: right">Custo Total</th>
              <th style="text-align: right">Lucro %</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            <tr *ngFor="let f of filtered()" class="row-link row-clickable" (click)="open(f)">
              <td>
                <div class="desc">{{ f.description }}</div>
                <div class="desc-sub">{{ f.tripsPerMonth }} viagens/mês · {{ f.distanceOutward + f.distanceReturn }} km/viagem</div>
              </td>
              <td>
                <span [class]="f.type === 'AVANCADO' ? 'badge badge-acc' : 'badge badge-blue'">
                  {{ f.type === 'AVANCADO' ? 'Avançada' : 'Simples' }}
                </span>
              </td>
              <td><span style="font-family: var(--font-mono); font-size: 11.5px; color: var(--text2)">{{ f.createdAt | date:'dd/MM/yyyy' }}</span></td>
              <td class="num">{{ fmtBRL(f.result?.grossRevenue) }}</td>
              <td class="num" style="color: var(--warn)">{{ fmtBRL(f.result?.totalCost) }}</td>
              <td class="num">
                <span [style.color]="profitColor(f.result?.netProfitPct)">
                  {{ fmtPct(f.result?.netProfitPct) }}
                </span>
              </td>
              <td>
                <div class="row-actions">
                  <button class="icon-btn danger" title="Excluir" (click)="$event.stopPropagation(); delete(f.id)">
                    <svg width="14" height="14" viewBox="0 0 16 16" fill="none">
                      <path d="M3 4h10M6 4V2.5a1 1 0 011-1h2a1 1 0 011 1V4M5 4l.5 9a1 1 0 001 1h3a1 1 0 001-1L11 4"
                        stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/>
                    </svg>
                  </button>
                </div>
              </td>
            </tr>
            <tr *ngIf="filtered().length === 0">
              <td colspan="7" style="text-align:center; color: var(--text3); padding: 32px">
                Nenhuma simulação encontrada.
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <!-- Detail Panel -->
    <div class="detail-overlay" *ngIf="selected()" (click)="close()">
      <div class="detail-panel" (click)="$event.stopPropagation()">
        <div class="detail-header">
          <div>
            <div class="detail-title">{{ selected()!.description }}</div>
            <div class="detail-meta">
              {{ selected()!.type === 'AVANCADO' ? 'Avançada' : 'Simples' }} ·
              {{ selected()!.tripsPerMonth }} viagens/mês ·
              {{ selected()!.distanceOutward + selected()!.distanceReturn }} km/viagem ·
              {{ selected()!.createdAt | date:'dd/MM/yyyy' }}
            </div>
          </div>
          <button class="close-btn" (click)="close()">
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
              <path d="M4 4l8 8M12 4l-8 8" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>
            </svg>
          </button>
        </div>

        <div class="detail-body" *ngIf="selected()!.result as r">

          <!-- Hero -->
          <div class="d-hero">
            <div class="d-hero-label">Faturamento Bruto / Mês</div>
            <div class="d-hero-val">{{ fmtBRL(r.grossRevenue) }}</div>
            <div class="d-hero-sub">{{ fmtBRL(r.netRevenue) }} líquido · {{ fmtKm(r.revenuePerKm) }}</div>
          </div>

          <!-- Estrutura de Custos -->
          <div class="d-block">
            <div class="d-block-head">▸ Estrutura de Custos / Mês</div>
            <div class="d-row"><span class="d-lbl">Total km / mês</span><span class="d-val">{{ r.kmPerMonth != null ? r.kmPerMonth.toFixed(0) : '—' }} km</span></div>
            <div class="d-row"><span class="d-lbl">Custo Total / km</span><span class="d-val">{{ fmtKm(r.totalCostPerKm) }}</span></div>
            <div class="d-row"><span class="d-lbl">Custo Fixo / km</span><span class="d-val">{{ fmtKm(r.fixedCostPerKm) }}</span></div>
            <div class="d-row"><span class="d-lbl">Custo Fixo Total</span><span class="d-val">{{ fmtBRL(r.totalFixedCost) }}</span></div>
            <div class="d-row"><span class="d-lbl">Custo Variável Total</span><span class="d-val warn">{{ fmtBRL(r.totalVariableCost) }}</span></div>
            <div class="d-row hi-warn"><span class="d-lbl" style="font-weight:600">Total Custos / Mês</span><span class="d-val warn big">{{ fmtBRL(r.totalCost) }}</span></div>
          </div>

          <!-- Faturamento -->
          <div class="d-block">
            <div class="d-block-head">▸ Faturamento</div>
            <div class="d-row"><span class="d-lbl">Fat. Bruto / Viagem</span><span class="d-val acc">{{ fmtBRL(r.grossRevenuePerTrip) }}</span></div>
            <div class="d-row"><span class="d-lbl">Fat. Líq. / Viagem</span><span class="d-val">{{ fmtBRL(r.netRevenuePerTrip) }}</span></div>
            <div class="d-row"><span class="d-lbl">Markup aplicado</span><span class="d-val">{{ fmtPct1(selected()!.markup) }}</span></div>
            <div class="d-row"><span class="d-lbl">Impostos s/ Faturamento</span><span class="d-val">{{ fmtBRL(r.taxes) }}</span></div>
            <div class="d-row hi"><span class="d-lbl" style="font-weight:600">Fat. Líquido / Mês</span><span class="d-val acc big">{{ fmtBRL(r.netRevenue) }}</span></div>
            <div class="d-row"><span class="d-lbl">Fat. Bruto / Mês</span><span class="d-val acc">{{ fmtBRL(r.grossRevenue) }}</span></div>
          </div>

          <!-- Margem de Contribuição -->
          <div class="d-block">
            <div class="d-block-head">▸ Margem de Contribuição</div>
            <div class="d-row"><span class="d-lbl">MC Absoluta</span><span class="d-val acc big">{{ fmtBRL(r.contributionMarginAbs) }}</span></div>
            <div class="d-row"><span class="d-lbl">MC Relativa</span><span class="d-val acc">{{ fmtPct(r.contributionMarginPct) }}</span></div>
            <div class="d-row"><span class="d-lbl">Break-even</span><span class="d-val" style="color:var(--purple)">{{ fmtBRL(r.breakEven) }}</span></div>
          </div>

          <!-- Resultado -->
          <div class="d-block">
            <div class="d-block-head">▸ Resultado Operacional e Lucro</div>
            <div class="d-row"><span class="d-lbl">Resultado Operacional</span><span class="d-val">{{ fmtBRL(r.operationalResult) }}</span></div>
            <div class="d-row"><span class="d-lbl">IRPJ + CSLL</span><span class="d-val">{{ fmtBRL(r.irpjCsll) }}</span></div>
            <div class="d-row hi-green"><span class="d-lbl" style="font-weight:600">Lucro Líquido</span><span class="d-val green big">{{ fmtBRL(r.netProfit) }}</span></div>
            <div class="d-row hi-green"><span class="d-lbl">Lucro Líquido %</span><span class="d-val green">{{ fmtPct(r.netProfitPct) }}</span></div>
          </div>

          <!-- Volume -->
          <div class="d-block" *ngIf="r.totalVolume">
            <div class="d-block-head">▸ Volume</div>
            <div class="d-row"><span class="d-lbl">Volume Total / Mês</span><span class="d-val">{{ r.totalVolume != null ? r.totalVolume.toFixed(1) : '—' }} m³/ton</span></div>
          </div>

        </div>

        <div class="detail-body" *ngIf="!selected()!.result">
          <div style="text-align:center; color: var(--text3); padding: 24px">
            Resultado não disponível para este cálculo.
          </div>
        </div>
      </div>
    </div>
  `,
})
export class FreightsComponent implements OnInit {
  router = inject(Router);
  private freightService = inject(FreightService);

  freights = signal<Freight[]>([]);
  selected = signal<Freight | null>(null);
  filter = 'todos';
  search = '';

  ngOnInit() {
    this.freightService.getAll().subscribe(list => this.freights.set(list));
  }

  filtered() {
    return this.freights().filter(f => {
      const matchType = this.filter === 'todos' || f.type.toLowerCase() === this.filter;
      const matchSearch = !this.search || f.description.toLowerCase().includes(this.search.toLowerCase());
      return matchType && matchSearch;
    });
  }

  countByType(type: string) {
    return this.freights().filter(f => f.type === type).length;
  }

  open(f: Freight) {
    this.selected.set(f);
  }

  close() {
    this.selected.set(null);
  }

  delete(id: string) {
    if (!confirm('Excluir esta simulação?')) return;
    this.freightService.delete(id).subscribe(() => {
      this.freights.update(list => list.filter(f => f.id !== id));
      if (this.selected()?.id === id) this.close();
    });
  }

  fmtBRL(v?: number) {
    if (v == null || !isFinite(v)) return '—';
    return v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
  }

  fmtPct(v?: number) {
    if (v == null) return '—';
    return (v * 100).toFixed(1).replace('.', ',') + '%';
  }

  fmtPct1(v?: number) {
    if (v == null) return '—';
    return v.toFixed(1).replace('.', ',') + '%';
  }

  fmtKm(v?: number) {
    if (v == null || !isFinite(v)) return '—';
    return 'R$ ' + v.toFixed(4).replace('.', ',') + '/km';
  }

  profitColor(v?: number) {
    if (!v) return 'var(--text2)';
    if (v >= 0.08) return 'var(--success)';
    if (v >= 0.04) return 'var(--warn)';
    return 'var(--danger)';
  }
}
