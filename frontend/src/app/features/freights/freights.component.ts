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
            <tr *ngFor="let f of filtered()" class="row-link">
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
                  <button class="icon-btn danger" title="Excluir" (click)="delete(f.id)">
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
  `,
})
export class FreightsComponent implements OnInit {
  router = inject(Router);
  private freightService = inject(FreightService);

  freights = signal<Freight[]>([]);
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

  delete(id: string) {
    if (!confirm('Excluir esta simulação?')) return;
    this.freightService.delete(id).subscribe(() => {
      this.freights.update(list => list.filter(f => f.id !== id));
    });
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
