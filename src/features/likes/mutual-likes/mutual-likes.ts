import { Component, inject, OnInit, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { PaginatorModule, PaginatorState } from '@openng/optimus-ui/paginator';
import { SkeletonModule } from '@openng/optimus-ui/skeleton';

import { LikesService } from '../../../core/services/likes-service';
import { Member } from '../../../core/types/member';
import { MemberCard } from '../../members/member-card/member-card';

@Component({
  imports: [RouterLink, PaginatorModule, SkeletonModule, MemberCard],
  selector: 'app-mutual-likes',
  styleUrl: './mutual-likes.css',
  templateUrl: './mutual-likes.html',
})
export class MutualLikes implements OnInit {
  private likesService = inject(LikesService);

  members = signal<Member[]>([]);
  loading = signal(false);

  totalRecords = signal(0);
  first = signal(0);
  pageSize = signal(10);

  readonly skeletonItems = Array.from({ length: 10 }, (_, i) => i);

  ngOnInit() {
    this.loadMembers();
  }

  loadMembers(): void {
    this.loading.set(true);

    const page = Math.floor(this.first() / this.pageSize()) + 1;

    this.likesService.getMutualLikes(page, this.pageSize()).subscribe({
      next: (response) => {
        this.members.set(response.items);
        this.totalRecords.set(response.totalCount);
        this.loading.set(false);
      },
      error: () => {
        this.members.set([]);
        this.totalRecords.set(0);
        this.loading.set(false);
      },
    });
  }

  onMemberUnliked(memberId: string) {
    this.members.update((members) => members.filter((member) => member.id !== memberId));
    this.totalRecords.update((total) => Math.max(0, total - 1));
  }

  onUnlikeFailed(memberId: string) {
    const alreadyExists = this.members().some((member) => member.id === memberId);
    if (alreadyExists) return;

    this.loadMembers();
  }

  onPageChange(event: PaginatorState): void {
    this.first.set(event.first ?? 0);
    this.pageSize.set(event.rows ?? 10);

    this.loadMembers();
  }
}
