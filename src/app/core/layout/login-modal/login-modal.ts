import { Component, signal, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { AuthService } from '../../../services/auth';

@Component({
  selector: 'app-login-modal',
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './login-modal.html',
  styleUrls: ['./login-modal.css'],
})
export class LoginModal {
  private formBuilder = inject(FormBuilder);
  private authService = inject(AuthService);

  showModal = signal(false);
  isSignUp = signal(false);
  isLoading = signal(false);
  errorMessage = signal('');

  loginForm!: FormGroup;

  constructor() {
    this.createForm();
  }

  private createForm() {
    this.loginForm = this.formBuilder.group({
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, Validators.minLength(6)]],
      name: [''],
      department: [''],
      role: [''],
    });
  }

  openModal() {
    this.showModal.set(true);
    this.isSignUp.set(false);
    this.errorMessage.set('');
    this.createForm();
  }

  closeModal() {
    this.showModal.set(false);
    this.createForm();
  }

  toggleAuthMode() {
    this.isSignUp.update(val => !val);
    this.errorMessage.set('');
    this.createForm();
  }

  handleSubmit() {
    if (this.loginForm.invalid) {
      this.errorMessage.set('Please fill in all required fields correctly');
      return;
    }

    this.isLoading.set(true);
    const formValue = this.loginForm.value;

    if (this.isSignUp()) {
      this.handleSignUp(formValue);
    } else {
      this.handleLogin(formValue);
    }
  }

  private handleLogin(formValue: any) {
    this.authService.login(formValue.email, formValue.password).subscribe({
      next: (users: any) => {
        if (users && users.length > 0) {
          const user = users[0];
          if (user.password === formValue.password) {
            this.authService.setCurrentUser({
              id: user.id,
              email: user.email,
              name: user.name,
              role: user.role,
              department: user.department,
            });
            this.closeModal();
            this.isLoading.set(false);
          } else {
            this.errorMessage.set('Invalid email or password');
            this.isLoading.set(false);
          }
        } else {
          this.errorMessage.set('Invalid email or password');
          this.isLoading.set(false);
        }
      },
      error: (err) => {
        console.error('Login error:', err);
        this.errorMessage.set('Login failed. Please try again.');
        this.isLoading.set(false);
      },
    });
  }

  private handleSignUp(formValue: any) {
    const newUser = {
      id: Math.random().toString(36).substr(2, 9),
      email: formValue.email,
      password: formValue.password,
      name: formValue.name,
      role: formValue.role || 'Employee',
      department: formValue.department || '',
    };

    this.authService.signup(newUser).subscribe({
      next: (user) => {
        this.authService.setCurrentUser({
          id: user.id,
          email: user.email,
          name: user.name,
          role: user.role,
          department: user.department,
        });
        this.closeModal();
        this.isLoading.set(false);
      },
      error: (err) => {
        console.error('Sign up error:', err);
        this.errorMessage.set('Sign up failed. Email might already exist.');
        this.isLoading.set(false);
      },
    });
  }
}
