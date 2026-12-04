import {Component, inject, signal} from '@angular/core';
import {FormBuilder, ReactiveFormsModule, Validators} from '@angular/forms';
import {AuthService} from '../../../services/auth-service/auth-service';
import {Router, RouterLink} from '@angular/router';

@Component({
  imports: [
    ReactiveFormsModule,
    RouterLink
  ],
  selector: 'app-register',
  styleUrl: './register.css',
  templateUrl: './register.html',
})
export class Register {
  private fb = inject(FormBuilder);
  private authService = inject(AuthService);
  private route = inject(Router);

  showPassword = signal(false);
  loading = signal(false);

  form = this.fb.nonNullable.group({
    firstName: ['', [Validators.required, Validators.minLength(2)]],
    lastName: ['', [Validators.required, Validators.minLength(2)]],
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(8)]],
  });

  invalid(name: 'firstName' | 'lastName' | 'email' | 'password'): boolean {
    const c = this.form.controls[name];
    return c.invalid && (c.dirty || c.touched);
  }

  togglePassword(): void {
    this.showPassword.update((v) => !v);
  }

  onSubmit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.loading.set(true);
    this.authService.register(this.form.getRawValue()).subscribe({
      next: (response) => {
        alert(response.message);
        this.route.navigateByUrl('/login');
      },
      error: (error) => {
        console.log(error);
      }
    })
    console.log('register payload', this.form.getRawValue());
    setTimeout(() => this.loading.set(false), 800); // remove once the API is connected
  }

  signUpWithGoogle(): void {

  }

  signUpWithFacebook(): void {

  }
}
