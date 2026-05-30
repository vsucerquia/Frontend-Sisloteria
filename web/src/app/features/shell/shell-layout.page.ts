import { CommonModule } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';

import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatListModule } from '@angular/material/list';
import { MatSidenavModule } from '@angular/material/sidenav';
import { MatToolbarModule } from '@angular/material/toolbar';

import { AuthService } from '../../core/auth.service';

type NavItem = { label: string; icon: string; link: string };

@Component({
  standalone: true,
  selector: 'app-shell-layout',
  imports: [
    CommonModule,
    RouterOutlet,
    RouterLink,
    RouterLinkActive,
    MatSidenavModule,
    MatToolbarModule,
    MatListModule,
    MatIconModule,
    MatButtonModule,
  ],
  template: `
    <mat-sidenav-container class="container" autosize>
      <mat-sidenav class="sidenav" [class.collapsed]="collapsed()" mode="side" opened>
        <div class="brand">
          <mat-icon>casino</mat-icon>
          @if (!collapsed()) {
            <span>SISLOTERIA</span>
          }
        </div>

        <mat-nav-list>
          @for (item of nav(); track item.link) {
            <a
              mat-list-item
              [routerLink]="item.link"
              routerLinkActive="active"
              [routerLinkActiveOptions]="{ exact: item.link === '/app' }"
            >
              <mat-icon matListItemIcon>{{ item.icon }}</mat-icon>
              @if (!collapsed()) {
                <span matListItemTitle>{{ item.label }}</span>
              }
            </a>
          }
        </mat-nav-list>
      </mat-sidenav>

      <mat-sidenav-content>
        <mat-toolbar class="toolbar" color="primary">
          <button mat-icon-button (click)="toggle()" aria-label="Toggle menu">
            <mat-icon>{{ collapsed() ? 'menu_open' : 'menu' }}</mat-icon>
          </button>

          <span class="title">Sistema de Lotería</span>

          <span class="spacer"></span>

          @if (username(); as u) {
            <span class="user">{{ u }}</span>
          }
          <button mat-button (click)="logout()">Salir</button>
        </mat-toolbar>

        <main class="content">
          <router-outlet />
        </main>
      </mat-sidenav-content>
    </mat-sidenav-container>
  `,
  styles: [
    `
      .container {
        height: 100dvh;
      }

      .sidenav {
        width: 260px;
        border-right: 1px solid color-mix(in srgb, var(--mat-sys-outline) 30%, transparent);
      }

      .sidenav.collapsed {
        width: 76px;
      }

      .brand {
        display: flex;
        align-items: center;
        gap: 10px;
        padding: 14px 16px;
        font-weight: 600;
        letter-spacing: 0.2px;
      }

      .toolbar {
        position: sticky;
        top: 0;
        z-index: 10;
      }

      .title {
        margin-left: 8px;
        font-weight: 500;
      }

      .spacer {
        flex: 1;
      }

      .user {
        opacity: 0.9;
        margin-right: 10px;
        font-size: 13px;
      }

      .content {
        padding: 18px;
      }

      a.active {
        background: color-mix(in srgb, var(--mat-sys-primary) 10%, transparent);
      }
    `,
  ],
})
export class ShellLayoutPage {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);

  readonly collapsed = signal(false);

  readonly nav = computed<NavItem[]>(() => [
    { label: 'Inicio', icon: 'home', link: '/app' },
    { label: 'Jugadores', icon: 'groups', link: '/app/jugadores' },
    { label: 'Juegos', icon: 'sports_esports', link: '/app/juegos' },
    { label: 'Sorteos', icon: 'event', link: '/app/sorteos' },
    { label: 'Boletos', icon: 'confirmation_number', link: '/app/boletos' },
    { label: 'Premios', icon: 'emoji_events', link: '/app/premios' },
    { label: 'Pagos', icon: 'payments', link: '/app/pagos' },
  ]);

  readonly username = this.auth.username;

  toggle() {
    this.collapsed.set(!this.collapsed());
  }

  logout() {
    this.auth.logout();
    void this.router.navigateByUrl('/login');
  }
}

