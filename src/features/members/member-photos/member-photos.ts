import { Component, inject, input, OnInit, signal } from '@angular/core';

import { PhotosService } from '../../../core/services/photos-service';
import { Photo } from '../../../core/types/photo';

@Component({
  imports: [],
  selector: 'app-member-photos',
  styleUrl: './member-photos.css',
  templateUrl: './member-photos.html',
})
export class MemberPhotos implements OnInit {
  id = input.required<string>();
  protected photos = signal<Photo[]>([]);
  private photosService = inject(PhotosService);

  ngOnInit() {
    this.photosService.getMemberPhotos(this.id()).subscribe({
      next: (photos) => {
        this.photos.set(photos);
      },
    });
  }
}
