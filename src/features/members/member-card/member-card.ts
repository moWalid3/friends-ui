import { Component, computed, inject, input, output } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Button } from '@openng/optimus-ui/button';
import { TagModule } from '@openng/optimus-ui/tag';

import { AgePipe } from '../../../core/pipes/age-pipe';
import { LikesService } from '../../../core/services/likes-service';
import { PresenceService } from '../../../core/services/presence-service';
import { Member } from '../../../core/types/member';

@Component({
  imports: [RouterLink, Button, TagModule, AgePipe],
  selector: 'app-member-card',
  styleUrl: './member-card.css',
  templateUrl: './member-card.html',
})
export class MemberCard {
  member = input.required<Member>();
  isMemberLiked = input<boolean | undefined>(undefined);
  unliked = output<string>();
  unlikeFailed = output<string>();

  protected likesService = inject(LikesService);
  protected presenceService = inject(PresenceService);

  protected isLiked = computed(() => {
    if (this.isMemberLiked() !== undefined) {
      return this.isMemberLiked();
    }

    return this.likesService.isMemberLiked(this.member().id);
  });

  toggleLike(event: Event) {
    event.stopPropagation();
    const memberId = this.member().id;

    if (this.isLiked()) {
      this.unliked.emit(memberId);
    }

    this.likesService.toggleLike(memberId).subscribe({
      error: () => {
        if (this.isLiked()) {
          this.unlikeFailed.emit(memberId);
        }
      },
    });
  }
}
