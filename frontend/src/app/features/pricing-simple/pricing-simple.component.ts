import { Component, inject, signal, OnInit } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { TopbarComponent } from '../../layout/topbar/topbar.component';
import { FreightService } from '../../core/services/freight.service';
import { debounceTime } from 'rxjs/operators';

interface SimpleResult {
  dieselCostPerKm: number;
  dieselCostPerTrip: number;
  dieselCostTotal: number;
  tiresCostTotal: number;
  tollTotal: number;
  totalCost: number;
  netRevenue: number;
  netRevenuePerTrip: number;
  netProfit: number;
  netProfitPct: number;
  revenuePerKm: number;
  kmMonth: number;
  pricePerTon: number;
}

@Component({
  selector: 'app-pricing-simple',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, TopbarComponent],
  template: `
    <app-topbar [crumbs]="['Simulação', 'Simples']" [showLive]="true">
      <button class="btn primary" (click)="save()" [disabled]="saving">
        {{ saving ? 'Salvando...' : saveSuccess ? 'Salvo ✓' : 'Salvar simulação' }}
      </button>
    </app-topbar>

    <div class="page">
      <div class="page-head">
        <div>
          <div class="page-h">Simulação Simples</div>
          <div class="page-sub">Cálculo rápido para cotação em campo · 7 variáveis</div>
        </div>
      </div>

      <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 18px" [formGroup]="form">
        <div class="card">
          <div class="card-head">
            <div class="card-head-title">Entradas</div>
            <div class="card-head-sub">preencha em segundos</div>
          </div>
          <div class="card-body">
            <div class="field">
              <label>Descrição da Operação</label>
              <div class="input-wrap"><input type="text" formControlName="description" placeholder="Ex: Frete SP → BH" style="font-family: var(--font-sans)" /></div>
            </div>
            <div class="field" style="position: relative; z-index: 1">
              <label>Regime Tributário</label>
              <select class="select" formControlName="taxRegime">
                <option value="lucro-real">Lucro Real</option>
                <option value="lucro-presumido">Lucro Presumido</option>
                <option value="simples">Simples Nacional</option>
                <option value="mei">MEI</option>
              </select>
            </div>
            <div class="g-2">
              <div class="field">
                <label>Distância / Viagem</label>
                <div class="input-wrap pad"><input type="number" formControlName="kmTotal" class="right" /><span class="unit">km</span></div>
              </div>
              <div class="field">
                <label>Viagens / Mês</label>
                <div class="input-wrap pad-lg"><input type="number" formControlName="tripsPerMonth" step="0.5" class="right" /><span class="unit">viagens</span></div>
              </div>
              <div class="field">
                <label>Capacidade</label>
                <div class="input-wrap pad-lg"><input type="number" formControlName="capacity" class="right" /><span class="unit">m³/ton</span></div>
              </div>
              <div class="field">
                <label>Custo Diesel / Litro</label>
                <div class="input-wrap pad"><input type="number" formControlName="dieselPrice" step="0.01" class="right" /><span class="unit">R$</span></div>
              </div>
              <div class="field">
                <label>Consumo Médio</label>
                <div class="input-wrap pad-lg"><input type="number" formControlName="averageConsumption" step="0.1" class="right" /><span class="unit">km/l</span></div>
              </div>
              <div class="field">
                <label>Custo Pneu / km</label>
                <div class="input-wrap pad-lg"><input type="number" formControlName="tiresCostPerKm" step="0.001" class="right" /><span class="unit">R$/km</span></div>
              </div>
              <div class="field">
                <label>Pedágio / Viagem</label>
                <div class="input-wrap pad"><input type="number" formControlName="toll" class="right" /><span class="unit">R$</span></div>
              </div>
              <div class="field">
                <label>Custo Fixo / Mês</label>
                <div class="input-wrap pad"><input type="number" formControlName="fixedCostMonth" class="right" /><span class="unit">R$</span></div>
              </div>
            </div>
            <div class="field"><label>Markup (Margem desejada)</label>
              <div class="input-wrap pad"><input type="number" formControlName="markup" step="0.5" class="right" /><span class="unit">%</span></div>
            </div>
          </div>
        </div>

        <div style="display: flex; flex-direction: column; gap: 14px">
          <div *ngIf="result()" class="simples-result">
            <div class="simples-hero">
              <div style="font-family: var(--font-mono); font-size: 10px; color: var(--text3); letter-spacing: 0.15em; text-transform: uppercase">
                ▸ FATURAMENTO MENSAL PROJETADO
              </div>
              <div class="simples-num">{{ fmtBRL(result()!.netRevenue) }}</div>
              <div style="font-family: var(--font-mono); font-size: 12px; color: var(--text2); margin-top: 6px">
                Lucro líquido projetado: <span style="color: var(--success)">{{ fmtBRL(result()!.netProfit) }} ({{ fmtPct(result()!.netProfitPct) }})</span>
              </div>
            </div>
            <div style="padding: 4px">
              <div class="r-row"><span class="r-label">Total km / mês</span><span class="r-val">{{ result()!.kmMonth.toFixed(0) }} km</span></div>
              <div class="r-row"><span class="r-label">Diesel / km</span><span class="r-val">{{ fmtKm(result()!.dieselCostPerKm) }}</span></div>
              <div class="r-row"><span class="r-label">Diesel / viagem</span><span class="r-val">{{ fmtBRL(result()!.dieselCostPerTrip) }}</span></div>
              <div class="r-row"><span class="r-label">Diesel total (mês)</span><span class="r-val">{{ fmtBRL(result()!.dieselCostTotal) }}</span></div>
              <div class="r-row"><span class="r-label">Pneus total (mês)</span><span class="r-val">{{ fmtBRL(result()!.tiresCostTotal) }}</span></div>
              <div class="r-row"><span class="r-label">Pedágio total (mês)</span><span class="r-val">{{ fmtBRL(result()!.tollTotal) }}</span></div>
              <div class="r-row"><span class="r-label">Custo Fixo / Mês</span><span class="r-val">{{ fmtBRL(form.get('fixedCostMonth')?.value) }}</span></div>
              <div class="r-row hi-warn"><span class="r-label bold">Custo Total / Mês</span><span class="r-val warn big">{{ fmtBRL(result()!.totalCost) }}</span></div>
              <div class="r-row"><span class="r-label">Fat. Sugerido / Viagem</span><span class="r-val acc">{{ fmtBRL(result()!.netRevenuePerTrip) }}</span></div>
              <div class="r-row hi"><span class="r-label bold">PPT Sugerido / Viagem</span><span class="r-val acc big">{{ fmtBRL(result()!.pricePerTon) }}</span></div>
              <div class="r-row"><span class="r-label">Fat. por km cobrado</span><span class="r-val acc">{{ fmtKm(result()!.revenuePerKm) }}</span></div>
            </div>
          </div>

          <div class="card" *ngIf="result()">
            <div class="card-head">
              <div class="card-head-title">Composição do Custo</div>
            </div>
            <div class="card-body">
              <div class="stack-bar-wrap">
                <ng-container *ngFor="let s of stackSlices()">
                  <div class="stack-seg" [style.flex]="s.value" [style.background]="s.color" [title]="s.label + ': ' + fmtBRL(s.value)"></div>
                </ng-container>
              </div>
              <div style="margin-top: 12px; display: flex; flex-direction: column; gap: 6px">
                <div *ngFor="let s of stackSlices()" class="stack-legend-row">
                  <div class="stack-dot" [style.background]="s.color"></div>
                  <span class="stack-label">{{ s.label }}</span>
                  <span class="stack-val">{{ fmtBRL(s.value) }}</span>
                  <span class="stack-pct">{{ fmtPct(s.value / result()!.netRevenue) }}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  `,
})
export class PricingSimpleComponent implements OnInit {
  private fb = inject(FormBuilder);
  private freightService = inject(FreightService);

  result = signal<SimpleResult | null>(null);
  saving = false;
  saveSuccess = false;

  form = this.fb.group({
    description: ['Frete SP → BH · Carga geral', Validators.required],
    taxRegime: ['lucro-real'],
    kmTotal: [1160],
    tripsPerMonth: [4],
    capacity: [28],
    dieselPrice: [7.17],
    averageConsumption: [2.4],
    tiresCostPerKm: [0.015],
    toll: [320],
    fixedCostMonth: [18500],
    markup: [12],
  });

  ngOnInit() {
    this.calculateLocal();
    this.form.valueChanges.pipe(debounceTime(200)).subscribe(() => this.calculateLocal());
  }

  calculateLocal() {
    const v = this.form.value;
    const kmPerTrip = v.kmTotal ?? 0;
    const trips = v.tripsPerMonth ?? 1;
    const kmMonth = kmPerTrip * trips;

    const dieselCostPerKm = (v.averageConsumption ?? 0) > 0 ? (v.dieselPrice ?? 0) / v.averageConsumption! : 0;
    const dieselCostPerTrip = dieselCostPerKm * kmPerTrip;
    const dieselCostTotal = dieselCostPerTrip * trips;
    const tiresCostTotal = (v.tiresCostPerKm ?? 0) * kmMonth;
    const tollTotal = (v.toll ?? 0) * trips;
    // custo fixo NÃO é multiplicado — já é mensal
    const totalCost = (v.fixedCostMonth ?? 0) + dieselCostTotal + tiresCostTotal + tollTotal;

    const markupDec = (v.markup ?? 0) / 100;
    const netRevenue = markupDec < 1 ? totalCost / (1 - markupDec) : 0;
    const netRevenuePerTrip = trips > 0 ? netRevenue / trips : 0;
    const netProfit = netRevenue - totalCost;
    const netProfitPct = netRevenue > 0 ? netProfit / netRevenue : 0;
    const revenuePerKm = kmMonth > 0 ? netRevenue / kmMonth : 0;
    const capacity = v.capacity ?? 0;
    const pricePerTon = capacity > 0 ? netRevenuePerTrip / capacity : 0;
    this.result.set({ dieselCostPerKm, dieselCostPerTrip, dieselCostTotal, tiresCostTotal, tollTotal, totalCost, netRevenue, netRevenuePerTrip, netProfit, netProfitPct, revenuePerKm, kmMonth, pricePerTon });
  }

  stackSlices() {
    const v = this.form.value;
    const r = this.result();
    if (!r) return [];
    const lucro = Math.max(0, r.netProfit);
    return [
      { label: 'Custo Fixo', value: v.fixedCostMonth ?? 0, color: 'var(--accent)' },
      { label: 'Diesel', value: r.dieselCostTotal, color: 'var(--warn)' },
      { label: 'Pneus', value: r.tiresCostTotal, color: 'var(--purple)' },
      { label: 'Pedágio', value: r.tollTotal, color: 'var(--blue)' },
      { label: 'Lucro', value: lucro, color: 'var(--success)' },
    ];
  }

  save() {
    if (this.form.invalid) return;
    this.saving = true;
    const v = this.form.value;
    this.freightService.createSimple({
      description: v.description,
      taxRegime: v.taxRegime,
      kmTotal: v.kmTotal,
      tripsPerMonth: v.tripsPerMonth,
      capacity: v.capacity,
      dieselPrice: v.dieselPrice,
      averageConsumption: v.averageConsumption,
      tiresCostPerKm: v.tiresCostPerKm,
      toll: v.toll,
      fixedCostMonth: v.fixedCostMonth,
      markup: v.markup,
    }).subscribe({
      next: () => { this.saving = false; this.saveSuccess = true; setTimeout(() => this.saveSuccess = false, 3000); },
      error: () => { this.saving = false; },
    });
  }

  fmtBRL(v?: number | null) {
    if (v == null || !isFinite(v)) return '—';
    return v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
  }

  fmtPct(v?: number) {
    if (v == null) return '—';
    return (v * 100).toFixed(1).replace('.', ',') + '%';
  }

  fmtKm(v?: number) {
    if (v == null || !isFinite(v)) return '—';
    return 'R$ ' + v.toFixed(4).replace('.', ',') + '/km';
  }
}
