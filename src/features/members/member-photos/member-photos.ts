import { Component, input } from '@angular/core';

@Component({
  imports: [],
  selector: 'app-member-photos',
  styleUrl: './member-photos.css',
  templateUrl: './member-photos.html',
})
export class MemberPhotos {
  photos = input<any>();
}
