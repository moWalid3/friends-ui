import { Component, computed, inject, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Button } from '@openng/optimus-ui/button';
import { TagModule } from '@openng/optimus-ui/tag';

import { AgePipe } from '../../../core/pipes/age-pipe';
import { LikesService } from '../../../core/services/likes-service';
import { Member } from '../../../core/types/member';

@Component({
  imports: [RouterLink, Button, TagModule, AgePipe],
  selector: 'app-member-card',
  styleUrl: './member-card.css',
  templateUrl: './member-card.html',
})
export class MemberCard {
  member = input.required<Member>();
  protected likesService = inject(LikesService);
  protected isLiked = computed(() => this.likesService.isMemberLiked(this.member().id));

  toggleLike(event: Event) {
    event.stopPropagation();

    this.likesService.toggleLike(this.member().id).subscribe();
  }
}
