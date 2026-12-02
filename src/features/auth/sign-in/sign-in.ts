import { Component } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { ButtonModule } from '@openng/optimus-ui/button';
import { CardModule } from '@openng/optimus-ui/card';
import { InputTextModule } from '@openng/optimus-ui/inputtext';
import { MessageModule } from '@openng/optimus-ui/message';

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
    console.log(this.signInForm.valid);
    console.log(this.signInForm.value);
  }
}
