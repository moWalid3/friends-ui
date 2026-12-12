import { Component, inject, signal } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { MessageService } from '@openng/optimus-ui/api';
import { ButtonModule } from '@openng/optimus-ui/button';
import { CardModule } from '@openng/optimus-ui/card';
import { DatePickerModule } from '@openng/optimus-ui/datepicker';
import { InputTextModule } from '@openng/optimus-ui/inputtext';
import { MessageModule } from '@openng/optimus-ui/message';
import { RadioButtonModule } from '@openng/optimus-ui/radiobutton';
import { StepperModule } from '@openng/optimus-ui/stepper';
import { TextareaModule } from '@openng/optimus-ui/textarea';
import {
  noFutureDateValidator,
  passwordsMatchValidator,
} from '../../../core/helpers/costomValidators';
import { formatDateOnly } from '../../../core/helpers/date-only';
import { AuthService } from '../../../core/services/auth-service';
import { Gender, RegisterData } from '../../../core/types/auth';

@Component({
  imports: [
    ButtonModule,
    StepperModule,
    InputTextModule,
    MessageModule,
    CardModule,
    RadioButtonModule,
    DatePickerModule,
    TextareaModule,
    ReactiveFormsModule,
  ],
  selector: 'app-sign-up',
  styleUrl: './sign-up.css',
  templateUrl: './sign-up.html',
  host: {
    class: 'grow flex flex-col justify-center items-center',
  },
})
export class SignUp {
  private messageService = inject(MessageService);
  private authService = inject(AuthService);
  private router = inject(Router);
  private fb = inject(NonNullableFormBuilder);

  protected errors = signal<string[]>([]);
  protected today = new Date();
  protected signUpForm = this.fb.group({
    credentials: this.fb.group({
      name: ['', [Validators.required, Validators.minLength(2)]],
      email: [
        '',
        [
          Validators.required,
          Validators.pattern(/^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/),
        ],
      ],
      password: [
        '',
        [
          Validators.required,
          Validators.pattern(
            /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[!@#$%^&*])[A-Za-z\d!@#$%^&*]{8,}$/,
          ),
        ],
      ],
      confirmPassword: ['', [Validators.required, passwordsMatchValidator]],
    }),
    profile: this.fb.group({
      gender: [Gender.Male, Validators.required],
      dateOfBirth: ['', [Validators.required, noFutureDateValidator]],
      city: ['', [Validators.required, Validators.minLength(2)]],
      country: ['', [Validators.required, Validators.minLength(2)]],
      description: ['', [Validators.maxLength(500)]],
    }),
  });

  isControlInvalid(groupName: string, controlName: string, errorCode: string) {
    const control = this.signUpForm.get(groupName)?.get(controlName);
    return control?.invalid && control.touched && control.dirty && control.hasError(errorCode);
  }

  onSubmit() {
    if (this.signUpForm.invalid) return;
    this.errors.set([]);

    const { confirmPassword, ...credentials } = this.signUpForm.getRawValue().credentials;

    const registerData: RegisterData = {
      ...credentials,
      ...this.signUpForm.getRawValue().profile,
      dateOfBirth: formatDateOnly(new Date(this.signUpForm.getRawValue().profile.dateOfBirth)),
    };

    this.authService.register(registerData).subscribe({
      next: () => {
        this.router.navigateByUrl('/members');
        this.messageService.add({ severity: 'success', summary: 'Signed up successfully' });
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
