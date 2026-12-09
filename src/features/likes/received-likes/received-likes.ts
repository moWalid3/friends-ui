import { Component, inject, OnInit, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { PaginatorModule, PaginatorState } from '@openng/optimus-ui/paginator';
import { SkeletonModule } from '@openng/optimus-ui/skeleton';

import { LikesService } from '../../../core/services/likes-service';
import { Member } from '../../../core/types/member';
import { MemberCard } from '../../members/member-card/member-card';

@Component({
  imports: [RouterLink, PaginatorModule, SkeletonModule, MemberCard],
  selector: 'app-received-likes',
  styleUrl: './received-likes.css',
  templateUrl: './received-likes.html',
})
export class ReceivedLikes implements OnInit {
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

    this.likesService.getReceivedLikes(page, this.pageSize()).subscribe({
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

  onPageChange(event: PaginatorState): void {
    this.first.set(event.first ?? 0);
    this.pageSize.set(event.rows ?? 10);

    this.loadMembers();
  }
}
