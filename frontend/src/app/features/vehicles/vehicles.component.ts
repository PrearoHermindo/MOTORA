import { Component, inject, OnInit, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { TopbarComponent } from '../../layout/topbar/topbar.component';
import { VehicleService } from '../../core/services/vehicle.service';
import { Vehicle } from '../../core/models/vehicle.model';

@Component({
  selector: 'app-vehicles',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, TopbarComponent],
  template: `
    <app-topbar [crumbs]="['Veículos']">
      <button class="btn primary" (click)="showModal = true">+ Cadastrar veículo</button>
    </app-topbar>

    <div class="page">
      <div class="page-head">
        <div>
          <div class="page-h">Veículos</div>
          <div class="page-sub">{{ vehicles().length }} veículo(s) na frota</div>
        </div>
      </div>

      <div class="table-wrap">
        <table class="table">
          <thead>
            <tr>
              <th>Veículo</th>
              <th>Placa</th>
              <th>Tipo</th>
              <th>Ano</th>
              <th style="text-align: right">Capacidade</th>
              <th style="text-align: right">Valor</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            <tr *ngFor="let v of vehicles()">
              <td>
                <div class="desc">{{ v.name }}</div>
              </td>
              <td><span style="font-family: var(--font-mono); font-size: 12px">{{ v.plate ?? '—' }}</span></td>
              <td>{{ v.type ?? '—' }}</td>
              <td>{{ v.year ?? '—' }}</td>
              <td class="num">{{ v.capacity }} m³/ton</td>
              <td class="num">{{ fmtBRL(v.value) }}</td>
              <td>
                <div class="row-actions">
                  <button class="icon-btn danger" title="Excluir" (click)="delete(v.id)">
                    <svg width="14" height="14" viewBox="0 0 16 16" fill="none">
                      <path d="M3 4h10M6 4V2.5a1 1 0 011-1h2a1 1 0 011 1V4M5 4l.5 9a1 1 0 001 1h3a1 1 0 001-1L11 4"
                        stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/>
                    </svg>
                  </button>
                </div>
              </td>
            </tr>
            <tr *ngIf="vehicles().length === 0">
              <td colspan="7" style="text-align:center; color: var(--text3); padding: 32px">
                Nenhum veículo cadastrado.
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <!-- Modal -->
    <div *ngIf="showModal" class="modal-overlay" (click)="closeModal()">
      <div class="modal-box" (click)="$event.stopPropagation()">
        <div class="modal-head">
          <div class="modal-title">Cadastrar Veículo</div>
          <button class="icon-btn" (click)="closeModal()">✕</button>
        </div>
        <form [formGroup]="form" (ngSubmit)="save()" class="modal-body">
          <div class="g-2">
            <div class="field">
              <label>Nome / Modelo *</label>
              <div class="input-wrap">
                <input type="text" formControlName="name" placeholder="Scania R 450 6x2" />
              </div>
            </div>
            <div class="field">
              <label>Placa</label>
              <div class="input-wrap">
                <input type="text" formControlName="plate" placeholder="BRA-2E19" />
              </div>
            </div>
            <div class="field">
              <label>Tipo</label>
              <div class="input-wrap">
                <select class="select" formControlName="type">
                  <option value="">Selecione</option>
                  <option value="Cavalo Mecânico">Cavalo Mecânico</option>
                  <option value="Semirreboque">Semirreboque</option>
                  <option value="Caminhão">Caminhão</option>
                  <option value="Outro">Outro</option>
                </select>
              </div>
            </div>
            <div class="field">
              <label>Ano</label>
              <div class="input-wrap">
                <input type="number" formControlName="year" placeholder="2022" />
              </div>
            </div>
            <div class="field">
              <label>Capacidade (m³/ton) *</label>
              <div class="input-wrap pad">
                <input type="number" formControlName="capacity" class="right" />
                <span class="unit">m³/ton</span>
              </div>
            </div>
            <div class="field">
              <label>Valor (R$)</label>
              <div class="input-wrap pad">
                <input type="number" formControlName="value" class="right" />
                <span class="unit">R$</span>
              </div>
            </div>
          </div>

          <div *ngIf="saveError" class="auth-error">{{ saveError }}</div>

          <div class="modal-actions">
            <button type="button" class="btn" (click)="closeModal()">Cancelar</button>
            <button type="submit" class="btn primary" [disabled]="saving">
              {{ saving ? 'Salvando...' : 'Cadastrar' }}
            </button>
          </div>
        </form>
      </div>
    </div>
  `,
})
export class VehiclesComponent implements OnInit {
  private vehicleService = inject(VehicleService);
  private fb = inject(FormBuilder);

  vehicles = signal<Vehicle[]>([]);
  showModal = false;
  saving = false;
  saveError = '';

  form = this.fb.group({
    name: ['', Validators.required],
    plate: [''],
    type: [''],
    year: [null as number | null],
    capacity: [0, [Validators.required, Validators.min(0)]],
    value: [null as number | null],
  });

  ngOnInit() {
    this.load();
  }

  load() {
    this.vehicleService.getAll().subscribe(list => this.vehicles.set(list));
  }

  save() {
    if (this.form.invalid) return;
    this.saving = true;
    this.saveError = '';
    const v = this.form.value;
    this.vehicleService.create({
      name: v.name!,
      plate: v.plate || undefined,
      type: v.type || undefined,
      year: v.year ?? undefined,
      capacity: v.capacity!,
      value: v.value ?? undefined,
    }).subscribe({
      next: () => { this.load(); this.closeModal(); },
      error: (e) => { this.saveError = e.error?.message ?? 'Erro ao salvar'; this.saving = false; },
    });
  }

  delete(id: string) {
    if (!confirm('Excluir este veículo?')) return;
    this.vehicleService.delete(id).subscribe(() => this.load());
  }

  closeModal() {
    this.showModal = false;
    this.form.reset({ capacity: 0 });
    this.saving = false;
    this.saveError = '';
  }

  fmtBRL(v?: number) {
    if (!v) return '—';
    return v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
  }
}
