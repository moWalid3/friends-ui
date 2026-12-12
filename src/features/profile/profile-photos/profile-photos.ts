import { Component, inject, OnDestroy, OnInit, signal } from '@angular/core';
import { ConfirmationService, MessageService } from '@openng/optimus-ui/api';
import { ButtonModule } from '@openng/optimus-ui/button';
import { ConfirmPopupModule } from '@openng/optimus-ui/confirmpopup';

import { AuthService } from '../../../core/services/auth-service';
import { MembersService } from '../../../core/services/members-service';
import { PhotosService } from '../../../core/services/photos-service';
import { Photo } from '../../../core/types/photo';

@Component({
  imports: [ButtonModule, ConfirmPopupModule],
  providers: [ConfirmationService],
  selector: 'app-profile-photos',
  templateUrl: './profile-photos.html',
})
export class ProfilePhotos implements OnInit, OnDestroy {
  private authService = inject(AuthService);
  private confirmationService = inject(ConfirmationService);
  private messageService = inject(MessageService);
  private photosService = inject(PhotosService);
  protected membersService = inject(MembersService);
  protected photos = signal<Photo[]>([]);
  protected selectedFile = signal<File | undefined>(undefined);
  protected previewUrl = signal<string | undefined>(undefined);
  protected fileError = signal<string | undefined>(undefined);
  protected uploading = signal(false);
  private previewObjectUrl?: string;

  ngOnInit() {
    const memberId = this.authService.currentUser()?.id;
    if (!memberId) return;

    this.photosService.getMemberPhotos(memberId).subscribe({
      next: (photos) => this.photos.set(photos),
    });
  }

  ngOnDestroy() {
    this.releasePreview();
  }

  onFileSelected(event: Event) {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    this.fileError.set(undefined);
    if (!file) return;

    const extension = file.name.split('.').pop()?.toLowerCase();
    const allowedExtensions = ['jpg', 'jpeg', 'png', 'webp'];
    const allowedMimeTypes = ['image/jpeg', 'image/png', 'image/webp'];
    if (
      !extension ||
      !allowedExtensions.includes(extension) ||
      (file.type && !allowedMimeTypes.includes(file.type))
    ) {
      this.clearSelection();
      input.value = '';
      this.fileError.set('Only JPG, JPEG, PNG, and WEBP files are allowed.');
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      this.clearSelection();
      input.value = '';
      this.fileError.set('The maximum file size is 5 MB.');
      return;
    }

    this.clearSelection();
    this.selectedFile.set(file);
    this.previewObjectUrl = URL.createObjectURL(file);
    this.previewUrl.set(this.previewObjectUrl);
  }

  uploadPhoto() {
    const file = this.selectedFile();
    if (!file || this.uploading()) return;

    this.uploading.set(true);
    this.photosService.uploadPhoto(file).subscribe({
      next: (photo) => {
        this.photos.update((photos) => [...photos, photo]);
        this.clearSelection();
        this.uploading.set(false);
        this.messageService.add({ severity: 'success', summary: 'Photo uploaded' });
      },
      error: () => {
        this.uploading.set(false);
        this.fileError.set('Could not upload this photo. Please try again.');
      },
    });
  }

  setMainPhoto(photo: Photo) {
    if (!photo.isApproved || this.isMainPhoto(photo)) return;

    const previousImageUrl = this.membersService.member()?.imageUrl;
    this.membersService.updateMemberImage(photo.url);
    this.photosService.setMainPhoto(photo.id).subscribe({
      next: () => {
        this.messageService.add({ severity: 'success', summary: 'Main photo updated' });
      },
      error: () => {
        this.membersService.updateMemberImage(previousImageUrl);
        this.messageService.add({ severity: 'error', summary: 'Could not update main photo' });
      },
    });
  }

  confirmDeletePhoto(photo: Photo, event: Event) {
    this.confirmationService.confirm({
      target: event.currentTarget as EventTarget,
      message: 'Delete this photo?',
      icon: 'pi pi-info-circle',
      rejectButtonProps: { label: 'Cancel', severity: 'secondary', outlined: true },
      acceptButtonProps: { label: 'Delete', severity: 'danger' },
      accept: () => this.deletePhoto(photo),
    });
  }

  private deletePhoto(photo: Photo) {
    const previousPhotos = this.photos();
    const wasMainPhoto = this.isMainPhoto(photo);
    const previousImageUrl = this.membersService.member()?.imageUrl;
    this.photos.update((photos) => photos.filter((item) => item.id !== photo.id));
    if (wasMainPhoto) this.membersService.updateMemberImage(undefined);

    this.photosService.deletePhoto(photo.id).subscribe({
      next: () => {
        const memberId = this.authService.currentUser()?.id;
        if (memberId && wasMainPhoto) this.membersService.getById(memberId).subscribe();
        this.messageService.add({ severity: 'success', summary: 'Photo deleted' });
      },
      error: () => {
        this.photos.set(previousPhotos);
        if (wasMainPhoto) this.membersService.updateMemberImage(previousImageUrl);
        this.messageService.add({ severity: 'error', summary: 'Could not delete photo' });
      },
    });
  }

  isMainPhoto(photo: Photo) {
    return this.membersService.member()?.imageUrl === photo.url;
  }

  private clearSelection() {
    this.releasePreview();
    this.selectedFile.set(undefined);
    this.previewUrl.set(undefined);
  }

  private releasePreview() {
    if (this.previewObjectUrl) URL.revokeObjectURL(this.previewObjectUrl);
    this.previewObjectUrl = undefined;
  }
}
