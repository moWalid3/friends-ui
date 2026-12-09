import { Component, signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { MemberPhotos } from '../member-photos/member-photos';
import { MemberProfileHeader } from '../member-profile-header/member-profile-header';
import { MemberProfile } from '../member-profile/member-profile';
import { MemberMessages } from '../member-messages/member-messages';

@Component({
  imports: [RouterOutlet, MemberProfileHeader, MemberProfile, MemberPhotos, MemberMessages],
  selector: 'app-member-detailed',
  styleUrl: './member-detailed.css',
  templateUrl: './member-detailed.html',
})
export class MemberDetailed {
  member = signal<any>({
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

  activeTab = signal<'profile' | 'photos' | 'messages'>('profile');

  tabs = [
    {
      label: 'Profile',
      value: 'profile',
      icon: 'pi pi-user',
    },
    {
      label: 'Photos',
      value: 'photos',
      icon: 'pi pi-images',
    },
    {
      label: 'Messages',
      value: 'messages',
      icon: 'pi pi-comments',
    },
  ] as const;

  onLikeChange(isLiked: boolean): void {
    const previous = this.member();

    this.member.update((member) => ({
      ...member,
      isLiked,
    }));

    // this.membersService.toggleLike(previous.id, isLiked).subscribe({
    //   error: () => this.member.set(previous),
    // });
  }
}
