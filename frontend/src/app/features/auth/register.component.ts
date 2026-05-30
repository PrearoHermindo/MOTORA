import { Component, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  template: `
    <div class="auth-page">
      <div class="auth-card">
        <div class="auth-brand">
          <div class="brand-mark large">M</div>
          <div>
            <div class="brand-name">MOTORA</div>
            <div class="brand-tag">SIMULADOR DE PRECIFICAÇÃO DE FRETE</div>
          </div>
        </div>

        <h2 class="auth-title">Criar conta</h2>

        <form [formGroup]="form" (ngSubmit)="submit()" class="auth-form">
          <div class="field">
            <label>Nome completo</label>
            <div class="input-wrap">
              <input type="text" formControlName="name" placeholder="João Silva" />
            </div>
          </div>
          <div class="field">
            <label>E-mail</label>
            <div class="input-wrap">
              <input type="email" formControlName="email" placeholder="seu@email.com" />
            </div>
          </div>
          <div class="field">
            <label>Senha</label>
            <div class="input-wrap">
              <input type="password" formControlName="password" placeholder="mínimo 6 caracteres" />
            </div>
          </div>

          <div *ngIf="error" class="auth-error">{{ error }}</div>

          <button type="submit" class="btn primary full" [disabled]="loading">
            {{ loading ? 'Criando...' : 'Criar conta' }}
          </button>
        </form>

        <p class="auth-link">
          Já tem conta? <a routerLink="/auth/login">Entrar</a>
        </p>
      </div>
    </div>
  `,
})
export class RegisterComponent {
  private auth = inject(AuthService);
  private router = inject(Router);
  private fb = inject(FormBuilder);

  form = this.fb.group({
    name: ['', Validators.required],
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(6)]],
  });

  loading = false;
  error = '';

  submit() {
    if (this.form.invalid) return;
    this.loading = true;
    this.error = '';
    const { name, email, password } = this.form.value;
    this.auth.register(name!, email!, password!).subscribe({
      next: () => this.router.navigate(['/dashboard']),
      error: (e) => { this.error = e.error?.message ?? 'Erro ao criar conta'; this.loading = false; },
    });
  }
}
