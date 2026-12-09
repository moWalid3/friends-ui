import { Component, input, output } from '@angular/core';
import { Button } from '@openng/optimus-ui/button';
import { MemberDetails } from '../../../core/types/member';

@Component({
  imports: [Button],
  selector: 'app-member-profile-header',
  styleUrl: './member-profile-header.css',
  templateUrl: './member-profile-header.html',
})
export class MemberProfileHeader {
  member = input.required<MemberDetails>();

  activeTab = input.required<'profile' | 'photos' | 'messages'>();

  tabChange = output<'profile' | 'photos' | 'messages'>();

  likedChange = output<boolean>();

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

  toggleLike(): void {
    this.likedChange.emit(!this.member().isLiked);
  }
}
