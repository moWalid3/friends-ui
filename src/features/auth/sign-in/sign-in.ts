import { Component, inject, signal } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { MessageService } from '@openng/optimus-ui/api';
import { ButtonModule } from '@openng/optimus-ui/button';
import { CardModule } from '@openng/optimus-ui/card';
import { InputTextModule } from '@openng/optimus-ui/inputtext';
import { MessageModule } from '@openng/optimus-ui/message';

import { AuthService } from '../../../core/services/auth-service';
import { LoginData } from '../../../core/types/auth';
import { environment } from '../../../environments/environment';

@Component({
  imports: [
    CardModule,
    ButtonModule,
    InputTextModule,
    MessageModule,
    RouterLink,
    ReactiveFormsModule,
  ],
  selector: 'app-sign-in',
  styleUrl: './sign-in.css',
  templateUrl: './sign-in.html',
  host: {
    class: 'grow flex justify-center items-center',
  },
})
export class SignIn {
  protected demoAdminCredentials = environment.demoAdminCredentials;
  private messageService = inject(MessageService);
  private authService = inject(AuthService);
  private router = inject(Router);

  protected errors = signal<string[]>([]);
  protected signInForm = new FormGroup({
    email: new FormControl('', [
      Validators.required,
      Validators.pattern(/^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/),
    ]),
    password: new FormControl('', [
      Validators.required,
      Validators.pattern(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[!@#$%^&*])[A-Za-z\d!@#$%^&*]{8,}$/),
    ]),
  });

  isInvalid(controlName: string) {
    const control = this.signInForm.get(controlName);
    return control?.invalid && control.touched && control.dirty;
  }

  onSubmit() {
    if (this.signInForm.invalid) return;
    this.errors.set([]);

    const loginData: LoginData = {
      email: this.signInForm.getRawValue().email ?? '',
      password: this.signInForm.getRawValue().password ?? '',
    };

    this.authService.login(loginData).subscribe({
      next: () => {
        this.router.navigateByUrl('/members');
        this.messageService.add({ severity: 'success', summary: 'Signed in successfully' });
      },
      error: (error) => {
        if (Array.isArray(error)) {
          this.errors.set(error);
        }
        if (error.error.detail) {
          this.errors.set([error.error.detail]);
        }
      },
    });
  }
}
