import { Component } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ButtonModule } from '@openng/optimus-ui/button';
import { CardModule } from '@openng/optimus-ui/card';
import { DatePickerModule } from '@openng/optimus-ui/datepicker';
import { InputTextModule } from '@openng/optimus-ui/inputtext';
import { MessageModule } from '@openng/optimus-ui/message';
import { RadioButtonModule } from '@openng/optimus-ui/radiobutton';
import { StepperModule } from '@openng/optimus-ui/stepper';
import {
  noFutureDateValidator,
  passwordsMatchValidator,
} from '../../../core/helpers/costomValidators';

enum Gender {
  Male = 1,
  Female = 2,
}

@Component({
  imports: [
    ButtonModule,
    StepperModule,
    InputTextModule,
    MessageModule,
    CardModule,
    RadioButtonModule,
    DatePickerModule,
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
  protected today = new Date();
  protected signUpForm = new FormGroup({
    credentials: new FormGroup({
      name: new FormControl('', [Validators.required, Validators.minLength(2)]),
      email: new FormControl('', [
        Validators.required,
        Validators.pattern(/^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/),
      ]),
      password: new FormControl('', [
        Validators.required,
        Validators.pattern(
          /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[!@#$%^&*])[A-Za-z\d!@#$%^&*]{8,}$/,
        ),
      ]),
      confirmPassword: new FormControl('', [Validators.required, passwordsMatchValidator]),
    }),
    profile: new FormGroup({
      gender: new FormControl<Gender>(Gender.Male, [Validators.required]),
      dateOfBirth: new FormControl('', [Validators.required, noFutureDateValidator]),
      city: new FormControl('', [Validators.required, Validators.minLength(2)]),
      country: new FormControl('', [Validators.required, Validators.minLength(2)]),
    }),
  });

  isControlInvalid(groupName: string, controlName: string, errorCode: string) {
    const control = this.signUpForm.get(groupName)?.get(controlName);
    return control?.invalid && control.touched && control.dirty && control.hasError(errorCode);
  }

  onSubmit() {
    console.log(this.signUpForm.valid);
    console.log(this.signUpForm.value);
  }
}
