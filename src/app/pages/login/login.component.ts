import { Component, OnInit, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { Router } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { ToastService } from '../../services/toast.service';

@Component({
  imports: [ReactiveFormsModule, MatFormFieldModule, MatInputModule, MatButtonModule],
  selector: 'app-login',
  styleUrl: './login.component.scss',
  templateUrl: './login.component.html',
})
export class LoginComponent implements OnInit {
  private fb = inject(FormBuilder);
  private router = inject(Router);
  private authService = inject(AuthService);
  private toastService = inject(ToastService);

  invalidLogin = signal(false);
  showPassword = signal(false);
  demoCredentials = this.authService.demoCredentials;

  loginForm = this.fb.nonNullable.group({
    username: ['', [Validators.required]],
    password: ['', [Validators.required]],
  });

  ngOnInit(): void {
    this.authService.logout();
  }

  togglePasswordVisibility(): void {
    this.showPassword.update((visible) => !visible);
  }

  onSubmit(): void {
    if (this.loginForm.invalid) {
      this.loginForm.markAllAsTouched();
      this.invalidLogin.set(false);
      this.toastService.show('Please enter both username and password.', 'danger');
      return;
    }

    const { username, password } = this.loginForm.getRawValue();

    if (this.authService.login(username, password)) {
      this.invalidLogin.set(false);
      this.toastService.show('Login successful!', 'success');
      this.router.navigate(['/employees']);
    } else {
      this.invalidLogin.set(true);
      this.toastService.show('Invalid username or password.', 'danger');
    }
  }
}
