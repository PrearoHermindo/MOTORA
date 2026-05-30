import { Component, inject, signal, OnInit } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { TopbarComponent } from '../../layout/topbar/topbar.component';
import { FreightService } from '../../core/services/freight.service';
import { AdvancedResult } from '../../core/models/freight.model';
import { debounceTime } from 'rxjs/operators';

@Component({
  selector: 'app-pricing-advanced',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, TopbarComponent],
  template: `
    <app-topbar [crumbs]="['Simulação', 'Avançada']" [showLive]="true">
      <button class="results-toggle-btn" (click)="toggleResults()" *ngIf="result()">
        <svg width="14" height="14" viewBox="0 0 16 16" fill="none">
          <path d="M2 4h12M2 8h8M2 12h10" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/>
        </svg>
        {{ resultsOpen() ? 'Fechar' : 'Resultados' }}
      </button>
      <button class="btn primary" (click)="save()" [disabled]="saving">
        <svg width="14" height="14" viewBox="0 0 16 16" fill="none">
          <path d="M3 3v10a1 1 0 001 1h8a1 1 0 001-1V5l-2-2H4a1 1 0 00-1 1z" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round"/>
          <path d="M5 3v3h5V3M5 14v-4h6v4" stroke="currentColor" stroke-width="1.4"/>
        </svg>
        {{ saving ? 'Salvando...' : saveSuccess ? 'Salvo ✓' : 'Salvar simulação' }}
      </button>
    </app-topbar>

    <div class="workspace">
      <div class="workspace-main">

        <!-- KPI Strip -->
        <div class="kpi-strip" *ngIf="result()">
          <div class="kpi-cell acc">
            <div class="kpi-label">Fat. Bruto / Mês</div>
            <div class="kpi-val">{{ fmtBRL(result()!.fatBrutoMes) }}</div>
            <div class="kpi-sub">com impostos · gross-up</div>
          </div>
          <div class="kpi-cell grn">
            <div class="kpi-label">Lucro Líquido / Mês</div>
            <div class="kpi-val">{{ fmtBRL(result()!.lucroLiq) }}</div>
            <div class="kpi-sub">{{ fmtPct(result()!.lucroLiqPct) }} da receita</div>
          </div>
          <div class="kpi-cell prp">
            <div class="kpi-label">Break-even / Mês</div>
            <div class="kpi-val">{{ fmtBRL(result()!.breakEven) }}</div>
            <div class="kpi-sub">faturamento mínimo</div>
          </div>
          <div class="kpi-cell blu">
            <div class="kpi-label">Margem de Contrib.</div>
            <div class="kpi-val">{{ fmtPct(result()!.mcRel) }}</div>
            <div class="kpi-sub">{{ fmtBRL(result()!.mcAbs) }} absoluta</div>
          </div>
        </div>

        <div class="workspace-content" [formGroup]="form">

          <!-- Identificação -->
          <div class="card">
            <div class="card-head">
              <div class="card-head-glyph">⚡</div>
              <div class="card-head-title">Identificação da Operação</div>
              <div class="card-head-sub">campo obrigatório para salvar no histórico</div>
            </div>
            <div class="card-body">
              <div class="g-2">
                <div class="field">
                  <label>Descrição da Operação</label>
                  <div class="input-wrap">
                    <input type="text" formControlName="description" placeholder="Ex: Cuiabá → Santos · Soja a granel" style="font-family: var(--font-sans)" />
                  </div>
                </div>
                <div class="field">
                  <label>Regime Tributário</label>
                  <select class="select" formControlName="taxRegime">
                    <option value="lucro-real">Lucro Real</option>
                    <option value="lucro-presumido">Lucro Presumido</option>
                    <option value="simples">Simples Nacional</option>
                    <option value="mei">MEI</option>
                  </select>
                </div>
              </div>
            </div>
          </div>

          <!-- Parâmetros da Operação -->
          <div class="card" formGroupName="params">
            <div class="card-head">
              <div class="card-head-glyph">🗺</div>
              <div class="card-head-title">Parâmetros da Operação</div>
              <div class="card-head-sub">rota · viagens · impostos</div>
            </div>
            <div class="card-body">
              <div class="g-4">
                <div class="field"><label>Km Ida</label>
                  <div class="input-wrap pad"><input type="number" formControlName="distanceOutward" class="right" /><span class="unit">km</span></div>
                </div>
                <div class="field"><label>Km Retorno</label>
                  <div class="input-wrap pad"><input type="number" formControlName="distanceReturn" class="right" /><span class="unit">km</span></div>
                </div>
                <div class="field"><label>Nº Viagens / Mês</label>
                  <div class="input-wrap pad"><input type="number" formControlName="tripsPerMonth" step="0.1" class="right" /><span class="unit">viagens</span></div>
                </div>
                <div class="field"><label>Capacidade</label>
                  <div class="input-wrap pad"><input type="number" formControlName="capacity" class="right" /><span class="unit">m³/ton</span></div>
                </div>
              </div>
              <div class="g-3">
                <div class="field"><label>PIS / Cofins</label>
                  <div class="input-wrap pad"><input type="number" formControlName="pisCofins" step="0.01" class="right" /><span class="unit">%</span></div>
                </div>
                <div class="field"><label>ICMS</label>
                  <div class="input-wrap pad"><input type="number" formControlName="icms" step="0.01" class="right" /><span class="unit">%</span></div>
                </div>
                <div class="field"><label>Markup (Margem)</label>
                  <div class="input-wrap pad"><input type="number" formControlName="markup" step="0.5" class="right" /><span class="unit">%</span></div>
                </div>
              </div>
              <div class="g-3" style="margin-top: 4px" *ngIf="result()">
                <div class="snippet"><span class="snip-label">Total Km</span><span class="r-val">{{ result()!.totalKm }} km</span></div>
                <div class="snippet"><span class="snip-label">Km Mês</span><span class="r-val">{{ result()!.kmMes.toFixed(0) }} km</span></div>
                <div class="snippet"><span class="snip-label">Volume Total</span><span class="r-val">{{ result()!.volumeTotal.toFixed(1) }} m³</span></div>
              </div>
            </div>
          </div>

          <!-- Motorista -->
          <div class="card" formGroupName="driver">
            <div class="card-head">
              <div class="card-head-glyph">👤</div>
              <div class="card-head-title">Custo Fixo — Motoristas</div>
              <div class="card-head-sub">{{ form.get('driver.calculateDriver')?.value ? 'calculado · CLT' : 'pulado' }}</div>
              <div style="margin-left: auto">
                <div [class]="'toggle ' + (form.get('driver.calculateDriver')?.value ? 'on' : '')"
                  (click)="toggleDriver()">
                  <div class="toggle-track"></div>
                  <span class="toggle-label">Calcular motorista</span>
                </div>
              </div>
            </div>
            <div class="card-body" [class.faded]="!form.get('driver.calculateDriver')?.value">
              <div class="g-2">
                <div class="field"><label>Salário Motorista</label>
                  <div class="input-wrap pad"><input type="number" formControlName="salary" step="0.01" class="right" /><span class="unit">R$</span></div>
                </div>
                <div class="field"><label>Adicional Periculosidade</label>
                  <div class="input-wrap pad"><input type="number" formControlName="hazardPay" step="0.01" class="right" /><span class="unit">R$</span></div>
                </div>
                <div class="field"><label>Diária (por dia)</label>
                  <div class="input-wrap pad"><input type="number" formControlName="dailyAllowance" step="0.01" class="right" /><span class="unit">R$</span></div>
                </div>
                <div class="field"><label>Convênio</label>
                  <div class="input-wrap pad"><input type="number" formControlName="healthInsurance" step="0.01" class="right" /><span class="unit">R$</span></div>
                </div>
                <div class="field"><label>Alimentação</label>
                  <div class="input-wrap pad"><input type="number" formControlName="foodAllowance" step="0.01" class="right" /><span class="unit">R$</span></div>
                </div>
                <div class="field"><label>Seguro de Vida</label>
                  <div class="input-wrap pad"><input type="number" formControlName="lifeInsurance" step="0.01" class="right" /><span class="unit">R$</span></div>
                </div>
                <div class="field"><label>Premiação</label>
                  <div class="input-wrap pad"><input type="number" formControlName="bonus" step="0.01" class="right" /><span class="unit">R$</span></div>
                </div>
                <div class="field"><label>Bonificação Produtividade</label>
                  <div class="input-wrap pad"><input type="number" formControlName="productivityBonus" step="0.01" class="right" /><span class="unit">R$</span></div>
                </div>
              </div>
              <div *ngIf="result() && form.get('driver.calculateDriver')?.value" style="margin-top: 8px">
                <div class="sec-label">Encargos calculados</div>
                <div class="g-3">
                  <div class="snippet"><span class="snip-label">Salário Bruto</span><span class="r-val acc">{{ fmtBRL(result()!.motorista.salBruto) }}</span></div>
                  <div class="snippet"><span class="snip-label">Diária Total (26 dias)</span><span class="r-val">{{ fmtBRL(result()!.motorista.diariaTotal) }}</span></div>
                  <div class="snippet"><span class="snip-label">13º + Férias + ⅓</span><span class="r-val">{{ fmtBRL(result()!.motorista.decimo + result()!.motorista.ferias + result()!.motorista.tercoFerias) }}</span></div>
                  <div class="snippet"><span class="snip-label">Previdência (21,68%)</span><span class="r-val">{{ fmtBRL(result()!.motorista.previdencia) }}</span></div>
                  <div class="snippet"><span class="snip-label">FGTS (8%)</span><span class="r-val">{{ fmtBRL(result()!.motorista.fgts) }}</span></div>
                  <div class="snippet"><span class="snip-label">Multa 40%</span><span class="r-val">{{ fmtBRL(result()!.motorista.multa) }}</span></div>
                </div>
                <div class="summary-strip accent">
                  <span>TOTAL Motorista / Mês</span>
                  <span class="r-val acc huge">{{ fmtBRL(result()!.motorista.total) }}</span>
                </div>
              </div>
            </div>
          </div>

          <!-- CAPEX -->
          <div class="card" formGroupName="capex">
            <div class="card-head">
              <div class="card-head-glyph">🚛</div>
              <div class="card-head-title">CAPEX — Depreciação e Custo de Oportunidade</div>
              <div class="card-head-sub">Cavalo + Semirreboque</div>
            </div>
            <div class="card-body">
              <table class="capex">
                <thead>
                  <tr>
                    <th>Item</th>
                    <th><span class="col-tag cavalo">CAVALO</span></th>
                    <th><span class="col-tag semi">SEMIRREB.</span></th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td>Valor Total Equip. (R$)</td>
                    <td><input type="number" formControlName="truckValue" /></td>
                    <td><input type="number" formControlName="trailerValue" /></td>
                  </tr>
                  <tr>
                    <td>PIS / Cofins (R$)</td>
                    <td><input type="number" formControlName="truckPis" /></td>
                    <td><input type="number" formControlName="trailerPis" /></td>
                  </tr>
                  <tr>
                    <td>ICMS (R$)</td>
                    <td><input type="number" formControlName="truckIcms" /></td>
                    <td><input type="number" formControlName="trailerIcms" /></td>
                  </tr>
                  <tr *ngIf="result()">
                    <td>Equip. Ex-impostos</td>
                    <td class="calc">{{ fmtBRL(result()!.cavalo.exImp) }}</td>
                    <td class="calc">{{ fmtBRL(result()!.semi.exImp) }}</td>
                  </tr>
                  <tr>
                    <td>Depreciação Ano (%)</td>
                    <td><input type="number" formControlName="truckDepreciation" step="0.5" /></td>
                    <td><input type="number" formControlName="trailerDepreciation" step="0.5" /></td>
                  </tr>
                  <tr *ngIf="result()">
                    <td>Depreciação Ano (R$)</td>
                    <td class="calc">{{ fmtBRL(result()!.cavalo.deprecAno) }}</td>
                    <td class="calc">{{ fmtBRL(result()!.semi.deprecAno) }}</td>
                  </tr>
                  <tr>
                    <td>Taxa Selic (% aa)</td>
                    <td><input type="number" formControlName="truckSelic" step="0.25" /></td>
                    <td><input type="number" formControlName="trailerSelic" step="0.25" /></td>
                  </tr>
                  <tr *ngIf="result()">
                    <td>Remuneração Ano (R$)</td>
                    <td class="calc">{{ fmtBRL(result()!.cavalo.remAno) }}</td>
                    <td class="calc">{{ fmtBRL(result()!.semi.remAno) }}</td>
                  </tr>
                  <tr class="summary" *ngIf="result()">
                    <td>Depr + Remuneração / Mês</td>
                    <td class="calc">{{ fmtBRL(result()!.cavalo.mensal) }}</td>
                    <td class="calc">{{ fmtBRL(result()!.semi.mensal) }}</td>
                  </tr>
                </tbody>
              </table>

              <div class="sec-label" style="margin-top: 6px">Outros custos fixos mensais</div>
              <div class="g-4">
                <div class="field"><label>Custo Administrativo</label>
                  <div class="input-wrap pad"><input type="number" formControlName="adminCost" class="right" /><span class="unit">R$</span></div>
                </div>
                <div class="field"><label>IPVA + Seguro</label>
                  <div class="input-wrap pad"><input type="number" formControlName="ipvaInsurance" class="right" /><span class="unit">R$</span></div>
                </div>
                <div class="field"><label>Licenciamento</label>
                  <div class="input-wrap pad"><input type="number" formControlName="licensing" class="right" /><span class="unit">R$</span></div>
                </div>
                <div class="field"><label>Pedágio / Operação</label>
                  <div class="input-wrap pad"><input type="number" formControlName="tollPerTrip" class="right" /><span class="unit">R$</span></div>
                </div>
              </div>
              <div *ngIf="result()" class="summary-strip accent">
                <span>TOTAL Custo Fixo / Mês</span>
                <div style="display: flex; align-items: center; gap: 12px">
                  <span style="font-size: 11.5px; color: var(--text3); font-family: var(--font-mono)">{{ fmtKm(result()!.custoFixoKm) }}</span>
                  <span class="r-val acc huge">{{ fmtBRL(result()!.custoFixoMes) }}</span>
                </div>
              </div>
            </div>
          </div>

          <!-- Custos Variáveis -->
          <div class="card" formGroupName="variable">
            <div class="card-head">
              <div class="card-head-glyph">⛽</div>
              <div class="card-head-title">Custos Variáveis</div>
              <div class="card-head-sub">combustível · pneus · manutenção</div>
            </div>
            <div class="card-body">
              <div class="g-2">
                <div class="field"><label>Custo Diesel / Litro</label>
                  <div class="input-wrap pad"><input type="number" formControlName="dieselPrice" step="0.01" class="right" /><span class="unit">R$</span></div>
                </div>
                <div class="field"><label>Média Consumo</label>
                  <div class="input-wrap pad"><input type="number" formControlName="averageConsumption" step="0.1" class="right" /><span class="unit">km/l</span></div>
                </div>
                <div class="field"><label>Manutenção / km</label>
                  <div class="input-wrap pad"><input type="number" formControlName="maintenancePerKm" step="0.01" class="right" /><span class="unit">R$/km</span></div>
                </div>
                <div class="field"><label>Quantidade de Pneus</label>
                  <div class="input-wrap"><input type="number" formControlName="tiresQuantity" class="right" /></div>
                </div>
                <div class="field"><label>Custo por Pneu / km</label>
                  <div class="input-wrap pad"><input type="number" formControlName="costPerTireKm" step="0.001" class="right" /><span class="unit">R$/km</span></div>
                </div>
                <div class="field"><label>Lubrificantes / Fluídos</label>
                  <div class="input-wrap pad"><input type="number" formControlName="lubricants" class="right" /><span class="unit">R$</span></div>
                </div>
                <div class="field"><label>Seguro de Carga / Mês</label>
                  <div class="input-wrap pad"><input type="number" formControlName="cargoInsurance" class="right" /><span class="unit">R$</span></div>
                </div>
                <div class="field"><label>Taxas / Gerenc. Risco</label>
                  <div class="input-wrap pad"><input type="number" formControlName="riskManagement" class="right" /><span class="unit">R$</span></div>
                </div>
                <div class="field"><label>Lavagem e Limpeza</label>
                  <div class="input-wrap pad"><input type="number" formControlName="washing" class="right" /><span class="unit">R$</span></div>
                </div>
                <div class="field"><label>Despesas com Embalagens</label>
                  <div class="input-wrap pad"><input type="number" formControlName="packaging" class="right" /><span class="unit">R$</span></div>
                </div>
              </div>
              <div *ngIf="result()">
                <div class="sec-label" style="margin-top: 8px">Resumo por km</div>
                <div class="g-3">
                  <div class="snippet"><span class="snip-label">Diesel / km</span><span class="r-val">{{ fmtKm(result()!.dieselKm) }}</span></div>
                  <div class="snippet"><span class="snip-label">Pneus / km</span><span class="r-val">{{ fmtKm(result()!.pneusKm) }}</span></div>
                  <div class="snippet"><span class="snip-label">Total Var. / km</span><span class="r-val warn">{{ fmtKm(result()!.totalVarKm) }}</span></div>
                </div>
                <div class="summary-strip warn">
                  <span>TOTAL Variável / Mês</span>
                  <span class="r-val warn huge">{{ fmtBRL(result()!.totalVarMes) }}</span>
                </div>
              </div>
            </div>
          </div>

        </div>
      </div>

      <!-- Results sidebar -->
      <aside [class]="'results' + (resultsOpen() ? ' results-open' : '')" *ngIf="result()">
        <div class="results-head">
          <div>
            <div class="results-head-title">RESULTADOS · CENÁRIO BASE</div>
            <div class="scenario-name">{{ form.get('description')?.value || 'Operação atual' }}</div>
          </div>
          <button class="results-close-btn" (click)="toggleResults()">
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
              <path d="M4 4l8 8M12 4l-8 8" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>
            </svg>
          </button>
        </div>

        <div class="r-hero">
          <div class="h-label">FATURAMENTO BRUTO / VIAGEM</div>
          <div class="h-val" style="color: var(--accent)">{{ fmtBRL(result()!.fatBrutoViagem) }}</div>
          <div class="h-sub">{{ fmtBRL(result()!.fatLiqViagem) }} líquido · {{ fmtKm(result()!.rsKm) }}</div>
        </div>

        <div class="r-block">
          <div class="r-block-head">▸ ESTRUTURA DE CUSTOS / MÊS</div>
          <div class="r-row"><span class="r-label">Total km / mês</span><span class="r-val">{{ result()!.kmMes.toFixed(0) }} km</span></div>
          <div class="r-row"><span class="r-label">Custo Total / km</span><span class="r-val">{{ fmtKm(result()!.custoTotalKm) }}</span></div>
          <div class="r-row"><span class="r-label">Custo Fixo</span><span class="r-val">{{ fmtBRL(result()!.custoFixoMes) }}</span></div>
          <div class="r-row"><span class="r-label">Custo Variável</span><span class="r-val warn">{{ fmtBRL(result()!.totalVarMes) }}</span></div>
          <div class="r-row"><span class="r-label">Pedágio (mês)</span><span class="r-val">{{ fmtBRL(result()!.pedagioMes) }}</span></div>
          <div class="r-row hi-warn"><span class="r-label bold">Total Custos / Mês</span><span class="r-val warn big">{{ fmtBRL(result()!.custoTotalMes) }}</span></div>
        </div>

        <div class="r-block">
          <div class="r-block-head">▸ FATURAMENTO PROJETADO</div>
          <div class="r-row"><span class="r-label">Markup aplicado</span><span class="r-val">{{ form.get('params.markup')?.value }}%</span></div>
          <div class="r-row hi"><span class="r-label">Fat. Líquido / Mês</span><span class="r-val acc">{{ fmtBRL(result()!.fatLiqMes) }}</span></div>
          <div class="r-row"><span class="r-label">Gross-Up Impostos</span><span class="r-val">{{ fmtBRL(result()!.impostos) }}</span></div>
          <div class="r-row hi-green"><span class="r-label bold">Fat. Bruto / Mês</span><span class="r-val green big">{{ fmtBRL(result()!.fatBrutoMes) }}</span></div>
        </div>

        <div class="r-block">
          <div class="r-block-head">▸ MARGEM DE CONTRIBUIÇÃO</div>
          <div class="r-row"><span class="r-label">Faturamento Bruto</span><span class="r-val">{{ fmtBRL(result()!.fatBrutoMes) }}</span></div>
          <div class="r-row"><span class="r-label">(−) Custos Variáveis</span><span class="r-val">{{ fmtBRL(result()!.totalVarMes) }}</span></div>
          <div class="r-row"><span class="r-label">(−) Impostos</span><span class="r-val">{{ fmtBRL(result()!.impostos) }}</span></div>
          <div class="r-row hi-blue"><span class="r-label bold">MC Absoluta</span><span class="r-val blue big">{{ fmtBRL(result()!.mcAbs) }}</span></div>
          <div class="r-row hi-blue"><span class="r-label">MC Relativa</span><span class="r-val blue">{{ fmtPct(result()!.mcRel) }}</span></div>
        </div>

        <div class="r-block">
          <div class="r-block-head">▸ PONTO DE EQUILÍBRIO</div>
          <div class="r-row"><span class="r-label">Break-even</span><span class="r-val" style="color: var(--purple)">{{ fmtBRL(result()!.breakEven) }}</span></div>
          <div class="r-row"><span class="r-label">MC Relativa</span><span class="r-val">{{ fmtPct(result()!.mcRel) }}</span></div>
        </div>

        <div class="r-block">
          <div class="r-block-head">▸ RESULTADO OPERACIONAL</div>
          <div class="r-row"><span class="r-label">Resultado Op.</span><span class="r-val">{{ fmtBRL(result()!.resOp) }}</span></div>
          <div class="r-row"><span class="r-label">Resultado Op. %</span><span class="r-val">{{ fmtPct(result()!.resOpPct) }}</span></div>
          <div class="r-row"><span class="r-label">IRPJ + CSLL</span><span class="r-val">{{ fmtBRL(result()!.impLucro) }}</span></div>
          <div class="r-row hi-green"><span class="r-label bold">Lucro Líquido</span><span class="r-val green big">{{ fmtBRL(result()!.lucroLiq) }}</span></div>
          <div class="r-row hi-green"><span class="r-label">Lucro Líquido %</span><span class="r-val green">{{ fmtPct(result()!.lucroLiqPct) }}</span></div>
        </div>

        <div style="background: var(--surface2); border: 1px solid var(--border); border-radius: var(--r-sm); padding: 10px 12px; font-size: 11.5px; color: var(--text3); line-height: 1.5">
          <strong style="color: var(--text2)">MC</strong> = Fat. bruto − custos variáveis − impostos sobre vendas.
          &nbsp;<strong style="color: var(--text2)">Break-even</strong> = Custo Fixo ÷ MC Relativa.
          &nbsp;<strong style="color: var(--text2)">IRPJ</strong>: 15% até R$20k · 25% acima · <strong style="color: var(--text2)">CSLL</strong>: 9%
        </div>
      </aside>
    </div>
  `,
})
export class PricingAdvancedComponent implements OnInit {
  private fb = inject(FormBuilder);
  private freightService = inject(FreightService);

  result = signal<AdvancedResult | null>(null);
  resultsOpen = signal(false);

  toggleResults() { this.resultsOpen.update(v => !v); }
  saving = false;
  saveSuccess = false;

  form = this.fb.group({
    description: ['Operação Cuiabá → Santos', Validators.required],
    taxRegime: ['lucro-real'],
    params: this.fb.group({
      distanceOutward: [960],
      distanceReturn: [960],
      tripsPerMonth: [4.8],
      capacity: [48],
      pisCofins: [9.25],
      icms: [0],
      markup: [12.5],
    }),
    driver: this.fb.group({
      calculateDriver: [true],
      salary: [2270.52],
      hazardPay: [2],
      dailyAllowance: [110],
      healthInsurance: [467.05],
      foodAllowance: [365],
      lifeInsurance: [18.62],
      bonus: [500],
      productivityBonus: [2000],
    }),
    capex: this.fb.group({
      truckValue: [820000],
      truckPis: [75850],
      truckIcms: [98400],
      truckDepreciation: [15],
      truckSelic: [14.75],
      trailerValue: [350000],
      trailerPis: [32375],
      trailerIcms: [42000],
      trailerDepreciation: [15],
      trailerSelic: [14.75],
      adminCost: [4500],
      ipvaInsurance: [1019.50],
      licensing: [25],
      tollPerTrip: [0],
    }),
    variable: this.fb.group({
      dieselPrice: [7.17],
      averageConsumption: [1.9],
      maintenancePerKm: [0.80],
      tiresQuantity: [36],
      costPerTireKm: [0.015],
      lubricants: [0],
      cargoInsurance: [250],
      riskManagement: [120],
      washing: [0],
      packaging: [0],
    }),
  });

  ngOnInit() {
    this.calculate();
    this.form.valueChanges.pipe(debounceTime(300)).subscribe(() => this.calculate());
  }

  toggleDriver() {
    const current = this.form.get('driver.calculateDriver')?.value;
    this.form.get('driver.calculateDriver')?.setValue(!current);
  }

  calculate() {
    const payload = this.buildPayload();
    this.freightService.previewAdvanced(payload).subscribe({
      next: (r) => this.result.set(r),
      error: () => {},
    });
  }

  save() {
    if (this.form.invalid) return;
    this.saving = true;
    const payload = this.buildPayload();
    this.freightService.createAdvanced(payload).subscribe({
      next: () => { this.saving = false; this.saveSuccess = true; setTimeout(() => this.saveSuccess = false, 3000); },
      error: () => { this.saving = false; },
    });
  }

  private buildPayload() {
    const v = this.form.value;
    const p = v.params!;
    return {
      description: v.description!,
      taxRegime: v.taxRegime!,
      distanceOutward: p.distanceOutward ?? 0,
      distanceReturn: p.distanceReturn ?? 0,
      tripsPerMonth: p.tripsPerMonth ?? 0,
      capacity: p.capacity ?? 0,
      pisCofins: p.pisCofins ?? 0,
      icms: p.icms ?? 0,
      markup: p.markup ?? 0,
      driver: {
        calculateDriver: v.driver!.calculateDriver ?? false,
        salary: v.driver!.salary ?? 0,
        hazardPay: v.driver!.hazardPay ?? 0,
        dailyAllowance: v.driver!.dailyAllowance ?? 0,
        healthInsurance: v.driver!.healthInsurance ?? 0,
        foodAllowance: v.driver!.foodAllowance ?? 0,
        lifeInsurance: v.driver!.lifeInsurance ?? 0,
        bonus: v.driver!.bonus ?? 0,
        productivityBonus: v.driver!.productivityBonus ?? 0,
      },
      capex: {
        truckValue: v.capex!.truckValue ?? 0,
        truckPis: v.capex!.truckPis ?? 0,
        truckIcms: v.capex!.truckIcms ?? 0,
        truckDepreciation: v.capex!.truckDepreciation ?? 0,
        truckSelic: v.capex!.truckSelic ?? 0,
        trailerValue: v.capex!.trailerValue ?? 0,
        trailerPis: v.capex!.trailerPis ?? 0,
        trailerIcms: v.capex!.trailerIcms ?? 0,
        trailerDepreciation: v.capex!.trailerDepreciation ?? 0,
        trailerSelic: v.capex!.trailerSelic ?? 0,
        adminCost: v.capex!.adminCost ?? 0,
        ipvaInsurance: v.capex!.ipvaInsurance ?? 0,
        licensing: v.capex!.licensing ?? 0,
        tollPerTrip: v.capex!.tollPerTrip ?? 0,
      },
      variable: {
        dieselPrice: v.variable!.dieselPrice ?? 0,
        averageConsumption: v.variable!.averageConsumption ?? 0,
        maintenancePerKm: v.variable!.maintenancePerKm ?? 0,
        tiresQuantity: v.variable!.tiresQuantity ?? 0,
        costPerTireKm: v.variable!.costPerTireKm ?? 0,
        lubricants: v.variable!.lubricants ?? 0,
        cargoInsurance: v.variable!.cargoInsurance ?? 0,
        riskManagement: v.variable!.riskManagement ?? 0,
        washing: v.variable!.washing ?? 0,
        packaging: v.variable!.packaging ?? 0,
      },
    } as any;
  }

  fmtBRL(v?: number) {
    if (v == null || !isFinite(v)) return '—';
    return v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
  }

  fmtPct(v?: number) {
    if (v == null) return '—';
    return (v * 100).toFixed(2).replace('.', ',') + '%';
  }

  fmtKm(v?: number) {
    if (v == null || !isFinite(v)) return '—';
    return 'R$ ' + v.toFixed(4).replace('.', ',') + '/km';
  }
}
