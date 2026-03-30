import { Component, ViewChild, inject } from '@angular/core';
import { RouterModule } from '@angular/router';
import { CommonModule } from '@angular/common';
import { AuthService } from '../../../services/auth';
import { LoginModal } from '../login-modal/login-modal';

@Component({
  selector: 'app-sidebar',
  imports: [RouterModule, CommonModule, LoginModal],
  templateUrl: './sidebar.html',
  styleUrls: ['./sidebar.css'],
})
export class Sidebar {
  authService = inject(AuthService);
  @ViewChild('loginModal') loginModal!: LoginModal;

  openLoginModal() {
    this.loginModal.openModal();
  }

  logout() {
    this.authService.logout();
  }

  getUserInitials(): string {
    const user = this.authService.currentUser();
    if (user?.name) {
      return user.name
        .split(' ')
        .map(n => n[0])
        .join('')
        .toUpperCase();
    }
    return 'U';
  }
}
