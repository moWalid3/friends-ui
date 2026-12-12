import { Component, DestroyRef, effect, inject, input, signal } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { Button } from '@openng/optimus-ui/button';

import { AgePipe } from '../../../core/pipes/age-pipe';
import { LikesService } from '../../../core/services/likes-service';
import { MembersService } from '../../../core/services/members-service';
import { PresenceService } from '../../../core/services/presence-service';

@Component({
  imports: [Button, AgePipe, RouterLink, RouterLinkActive],
  selector: 'app-member-profile-header',
  styleUrl: './member-profile-header.css',
  templateUrl: './member-profile-header.html',
})
export class MemberProfileHeader {
  private destroyRef = inject(DestroyRef);
  protected membersService = inject(MembersService);
  protected likesService = inject(LikesService);
  protected presenceService = inject(PresenceService);
  id = input.required<string>();

  isLiked = signal<boolean>(false);

  constructor() {
    effect(() => {
      this.isLiked.set(this.likesService.isMemberLiked(this.id()));
    });
  }

  tabs = [
    {
      label: 'Profile',
      routerLink: 'profile',
      icon: 'pi pi-user',
    },
    {
      label: 'Photos',
      routerLink: 'photos',
      icon: 'pi pi-images',
    },
    {
      label: 'Messages',
      routerLink: 'messages',
      icon: 'pi pi-comments',
    },
  ];

  toggleLike() {
    const subscription = this.likesService.toggleLike(this.id()).subscribe();

    this.destroyRef.onDestroy(() => subscription.unsubscribe());
  }
}
