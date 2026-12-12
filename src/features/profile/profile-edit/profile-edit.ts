import { Component, effect, inject, signal } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MessageService } from '@openng/optimus-ui/api';
import { ButtonModule } from '@openng/optimus-ui/button';
import { DatePickerModule } from '@openng/optimus-ui/datepicker';
import { InputTextModule } from '@openng/optimus-ui/inputtext';
import { MessageModule } from '@openng/optimus-ui/message';
import { RadioButtonModule } from '@openng/optimus-ui/radiobutton';
import { TextareaModule } from '@openng/optimus-ui/textarea';

import { noFutureDateValidator } from '../../../core/helpers/costomValidators';
import { formatDateOnly, parseDateOnly } from '../../../core/helpers/date-only';
import { MembersService } from '../../../core/services/members-service';
import { Gender } from '../../../core/types/auth';
import { UpdateMemberData } from '../../../core/types/member';

@Component({
  imports: [
    ButtonModule,
    DatePickerModule,
    InputTextModule,
    MessageModule,
    RadioButtonModule,
    ReactiveFormsModule,
    TextareaModule,
  ],
  selector: 'app-profile-edit',
  templateUrl: './profile-edit.html',
})
export class ProfileEdit {
  private fb = inject(NonNullableFormBuilder);
  private messageService = inject(MessageService);
  protected membersService = inject(MembersService);
  protected Gender = Gender;
  protected today = new Date();
  protected errors = signal<string[]>([]);
  protected saving = signal(false);

  protected profileForm = this.fb.group({
    name: ['', [Validators.required, Validators.minLength(2)]],
    gender: [Gender.Male, Validators.required],
    dateOfBirth: [new Date(), [Validators.required, noFutureDateValidator]],
    city: ['', [Validators.required, Validators.minLength(2)]],
    country: ['', [Validators.required, Validators.minLength(2)]],
    description: ['', [Validators.maxLength(500)]],
  });

  constructor() {
    effect(() => {
      const member = this.membersService.member();
      if (!member) return;

      this.profileForm.patchValue({
        name: member.name,
        gender: member.gender,
        dateOfBirth: parseDateOnly(member.dateOfBirth),
        city: member.city,
        country: member.country,
        description: member.description ?? '',
      });
    });
  }

  isInvalid(controlName: string, errorCode: string) {
    const control = this.profileForm.get(controlName);
    return control?.invalid && control.touched && control.dirty && control.hasError(errorCode);
  }

  onSubmit() {
    if (this.profileForm.invalid) {
      this.profileForm.markAllAsTouched();
      return;
    }

    const values = this.profileForm.getRawValue();
    const data: UpdateMemberData = {
      ...values,
      dateOfBirth: formatDateOnly(values.dateOfBirth),
      description: values.description || undefined,
    };

    this.errors.set([]);
    this.saving.set(true);
    this.membersService.update(data).subscribe({
      next: () => {
        this.messageService.add({ severity: 'success', summary: 'Profile updated' });
        this.saving.set(false);
      },
      error: (error) => {
        const detail = error?.error?.detail;
        this.errors.set(
          Array.isArray(error) ? error : detail ? [detail] : ['Could not update profile.'],
        );
        this.saving.set(false);
      },
    });
  }
}
