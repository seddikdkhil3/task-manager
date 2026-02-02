import { Component, inject, signal } from '@angular/core';
import { RouterLink, Router } from '@angular/router';
import { Auth, authState } from '@angular/fire/auth';
import { toSignal } from '@angular/core/rxjs-interop';
import { ThemeService } from '../../../services/theme-service';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-header',
  imports: [RouterLink, CommonModule],
  templateUrl: './header.html',
  styleUrl: './header.css',
})
export class Header {
  private readonly auth = inject(Auth);
  private readonly router = inject(Router);
  private readonly authState$ = authState(this.auth);
  protected readonly themeService = inject(ThemeService);

  protected readonly currentUser = toSignal(this.authState$);
  protected readonly isMenuOpen = signal(false);

  toggleMenu(): void {
    this.isMenuOpen.update(open => !open);
  }

  toggleTheme(): void {
    this.themeService.toggleTheme();
  }

  async logout(): Promise<void> {
    await this.auth.signOut();
    this.router.navigate(['']);
  }
}
