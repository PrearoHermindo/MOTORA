import { Routes } from '@angular/router';
import { authGuard } from './core/guards/auth.guard';

export const routes: Routes = [
  { path: '', redirectTo: '/dashboard', pathMatch: 'full' },

  // Auth routes (public)
  {
    path: 'auth',
    children: [
      { path: 'login',    loadComponent: () => import('./features/auth/login.component').then(m => m.LoginComponent) },
      { path: 'register', loadComponent: () => import('./features/auth/register.component').then(m => m.RegisterComponent) },
      { path: '', redirectTo: 'login', pathMatch: 'full' },
    ],
  },

  // Protected routes (require auth)
  {
    path: '',
    canActivate: [authGuard],
    loadComponent: () => import('./layout/main-layout/main-layout.component').then(m => m.MainLayoutComponent),
    children: [
      { path: 'dashboard', loadComponent: () => import('./features/dashboard/dashboard.component').then(m => m.DashboardComponent) },
      { path: 'vehicles',  loadComponent: () => import('./features/vehicles/vehicles.component').then(m => m.VehiclesComponent) },
      { path: 'freights',  loadComponent: () => import('./features/freights/freights.component').then(m => m.FreightsComponent) },
      {
        path: 'pricing',
        children: [
          { path: 'simple',   loadComponent: () => import('./features/pricing-simple/pricing-simple.component').then(m => m.PricingSimpleComponent) },
          { path: 'advanced', loadComponent: () => import('./features/pricing-advanced/pricing-advanced.component').then(m => m.PricingAdvancedComponent) },
        ],
      },
    ],
  },

  { path: '**', redirectTo: '/dashboard' },
];
