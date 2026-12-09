import { Component, model } from '@angular/core';
import { TagModule } from '@openng/optimus-ui/tag';

@Component({
  imports: [TagModule],
  selector: 'app-member-profile',
  styleUrl: './member-profile.css',
  templateUrl: './member-profile.html',
})
export class MemberProfile {
  member = model<any>({
    id: '123',
    name: 'Sarah Johnson',
    age: 24,
    city: 'Alexandria',
    country: 'Egypt',
    photoUrl: '/images/sarah.jpg',
    isOnline: true,
    isLiked: false,
    description: 'I love travelling, photography, music, and meeting new people!',
    memberSince: 'January 2025',
    lastActive: 'Just now',
    interests: ['Travel', 'Music', 'Photography'],
    photos: [
      {
        id: '23',
        url: 'user.png',
      },
      {
        id: '23sdf',
        url: 'user.png',
      },
      {
        id: '2sdf3',
        url: 'user.png',
      },
    ],
  });
}
