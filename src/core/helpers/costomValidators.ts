import { AbstractControl, ValidatorFn } from '@angular/forms';

export const passwordsMatchValidator: ValidatorFn = (control: AbstractControl) => {
  const password = control.parent?.get('password');
  const confirmPassword = control.parent?.get('confirmPassword');

  if (password?.value === confirmPassword?.value) {
    return null;
  }

  return { passwordsNotMatch: true };
};

export const noFutureDateValidator: ValidatorFn = (control: AbstractControl) => {
  if (!control.value) return null;

  const selectedDate = new Date(control.value);
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  return selectedDate > today ? { futureDate: true } : null;
};
