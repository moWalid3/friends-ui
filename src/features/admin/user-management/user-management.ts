import { HttpErrorResponse } from '@angular/common/http';
import { Component, inject, OnInit, signal } from '@angular/core';
import { ConfirmationService } from '@openng/optimus-ui/api';
import { ButtonModule } from '@openng/optimus-ui/button';
import { ConfirmPopupModule } from '@openng/optimus-ui/confirmpopup';
import { AdminService } from '../../../core/services/admin-service';
import { AdminUser, AppRole } from '../../../core/types/admin';

@Component({
  imports: [ButtonModule, ConfirmPopupModule],
  providers: [ConfirmationService],
  selector: 'app-user-management',
  templateUrl: './user-management.html',
  styleUrl: './user-management.css',
})
export class UserManagement implements OnInit {
  private adminService = inject(AdminService);
  private confirmationService = inject(ConfirmationService);
  protected users = signal<AdminUser[]>([]);
  protected loading = signal(false);
  protected savingUserId = signal<string | undefined>(undefined);
  protected editingUserId = signal<string | undefined>(undefined);
  protected draftRoles = signal<AppRole[]>([]);
  protected error = signal<string | undefined>(undefined);
  protected success = signal<string | undefined>(undefined);
  protected readonly roleOptions: AppRole[] = ['Member', 'Admin', 'Moderator'];

  ngOnInit() {
    this.loadUsers();
  }

  loadUsers() {
    this.loading.set(true);
    this.error.set(undefined);
    this.adminService.getUsersWithRoles().subscribe({
      next: (users) => {
        this.users.set(users);
        this.loading.set(false);
      },
      error: (error: unknown) => {
        this.error.set(this.errorMessage(error, 'Could not load registered users.'));
        this.loading.set(false);
      },
    });
  }

  beginEditing(user: AdminUser) {
    this.success.set(undefined);
    this.error.set(undefined);
    this.editingUserId.set(user.id);
    this.draftRoles.set([...user.roles]);
  }

  cancelEditing() {
    this.editingUserId.set(undefined);
    this.draftRoles.set([]);
    this.error.set(undefined);
  }

  toggleRole(role: AppRole, checked: boolean) {
    this.draftRoles.update((roles) =>
      checked
        ? roles.includes(role)
          ? roles
          : [...roles, role]
        : roles.filter((item) => item !== role),
    );
  }

  saveRoles(user: AdminUser, event: Event) {
    const roles = this.draftRoles();
    if (!roles.length || this.savingUserId()) return;
    const removed = user.roles.filter((role) => !roles.includes(role));
    const removedWarning = removed.length ? ` This removes ${removed.join(', ')}.` : '';
    this.confirmationService.confirm({
      target: event.currentTarget as EventTarget,
      message: `Replace ${user.email}'s complete role set with ${roles.join(', ')}?${removedWarning}`,
      icon: 'pi pi-exclamation-triangle',
      rejectButtonProps: { label: 'Keep current roles', severity: 'secondary', outlined: true },
      acceptButtonProps: { label: 'Replace roles', severity: 'primary' },
      accept: () => this.persistRoles(user, roles),
    });
  }

  private persistRoles(user: AdminUser, roles: AppRole[]) {
    this.savingUserId.set(user.id);
    this.error.set(undefined);
    this.success.set(undefined);
    this.adminService.editRoles(user.id, roles).subscribe({
      next: (updatedUser) => {
        this.users.update((users) =>
          users.map((item) => (item.id === user.id ? updatedUser : item)),
        );
        this.editingUserId.set(undefined);
        this.draftRoles.set([]);
        this.savingUserId.set(undefined);
        this.success.set(`Roles updated for ${updatedUser.email}.`);
      },
      error: (error: unknown) => {
        this.error.set(this.errorMessage(error, 'Could not update this account’s roles.'));
        this.savingUserId.set(undefined);
      },
    });
  }

  initials(email: string) {
    return email.slice(0, 1).toUpperCase();
  }

  private errorMessage(error: unknown, fallback: string) {
    if (Array.isArray(error)) return error.join(' ');
    if (error instanceof HttpErrorResponse) {
      const detail = error.error?.detail ?? error.error?.title ?? error.error?.message;
      return typeof detail === 'string' ? detail : fallback;
    }
    return fallback;
  }
}
