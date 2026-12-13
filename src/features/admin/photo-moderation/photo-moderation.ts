import { HttpErrorResponse } from '@angular/common/http';
import { Component, inject, OnInit, signal } from '@angular/core';
import { ConfirmationService } from '@openng/optimus-ui/api';
import { Button } from '@openng/optimus-ui/button';
import { ConfirmPopupModule } from '@openng/optimus-ui/confirmpopup';
import { AdminService } from '../../../core/services/admin-service';

import { PendingApprovalPhoto } from '../../../core/types/admin';

@Component({
  imports: [Button, ConfirmPopupModule],
  providers: [ConfirmationService],
  selector: 'app-photo-moderation',
  templateUrl: './photo-moderation.html',
  styleUrl: './photo-moderation.css',
})
export class PhotoModeration implements OnInit {
  private adminService = inject(AdminService);
  private confirmationService = inject(ConfirmationService);
  protected photos = signal<PendingApprovalPhoto[]>([]);
  protected loading = signal(false);
  protected workingIds = signal<string[]>([]);
  protected error = signal<string | undefined>(undefined);
  protected success = signal<string | undefined>(undefined);

  ngOnInit() {
    this.loadPhotos();
  }

  loadPhotos() {
    this.loading.set(true);
    this.error.set(undefined);
    this.adminService.getPendingApprovalPhotos().subscribe({
      next: (photos) => {
        this.photos.set(photos);
        this.loading.set(false);
      },
      error: (error: unknown) => {
        this.error.set(this.errorMessage(error, 'Could not load photos awaiting review.'));
        this.loading.set(false);
      },
    });
  }

  approve(photo: PendingApprovalPhoto) {
    if (this.isWorking(photo.id)) return;
    this.setWorking(photo.id, true);
    this.error.set(undefined);
    this.success.set(undefined);
    this.adminService.approvePhoto(photo.id).subscribe({
      next: () => {
        this.photos.update((photos) => photos.filter((item) => item.id !== photo.id));
        this.setWorking(photo.id, false);
        this.success.set('Photo approved and removed from the review queue.');
      },
      error: (error: unknown) => {
        this.error.set(this.errorMessage(error, 'Could not approve this photo.'));
        this.setWorking(photo.id, false);
      },
    });
  }

  confirmReject(photo: PendingApprovalPhoto, event: Event) {
    this.confirmationService.confirm({
      target: event.currentTarget as EventTarget,
      message:
        'Rejecting permanently deletes this photo from storage and the application. This cannot be undone.',
      icon: 'pi pi-trash',
      rejectButtonProps: { label: 'Keep photo', severity: 'secondary', outlined: true },
      acceptButtonProps: { label: 'Delete photo', severity: 'danger' },
      accept: () => this.reject(photo),
    });
  }

  isWorking(id: string) {
    return this.workingIds().includes(id);
  }

  private reject(photo: PendingApprovalPhoto) {
    this.setWorking(photo.id, true);
    this.error.set(undefined);
    this.success.set(undefined);
    this.adminService.rejectPhoto(photo.id).subscribe({
      next: () => {
        this.photos.update((photos) => photos.filter((item) => item.id !== photo.id));
        this.setWorking(photo.id, false);
        this.success.set('Photo permanently deleted.');
      },
      error: (error: unknown) => {
        this.error.set(this.errorMessage(error, 'Could not delete this photo.'));
        this.setWorking(photo.id, false);
      },
    });
  }

  private setWorking(id: string, working: boolean) {
    this.workingIds.update((ids) => (working ? [...ids, id] : ids.filter((item) => item !== id)));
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
