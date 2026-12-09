import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Button } from '@openng/optimus-ui/button';
import { DrawerModule } from '@openng/optimus-ui/drawer';
import { InputTextModule } from '@openng/optimus-ui/inputtext';
import { PaginatorModule } from '@openng/optimus-ui/paginator';
import { SkeletonModule } from '@openng/optimus-ui/skeleton';
import { PaginatorState } from '@openng/optimus-ui/types/paginator';

import { MembersService } from '../../../core/services/members-service';
import { Member } from '../../../core/types/member';
import { MemberCard } from '../member-card/member-card';

@Component({
  imports: [
    MemberCard,
    FormsModule,
    InputTextModule,
    Button,
    SkeletonModule,
    PaginatorModule,
    DrawerModule,
  ],
  selector: 'app-member-list',
  styleUrl: './member-list.css',
  templateUrl: './member-list.html',
})
export class MemberList {
  private membersService = inject(MembersService);

  members = signal<Member[]>([]);
  loading = signal(false);

  search = signal('');
  activeQuickFilter = signal('all');

  filtersVisible = signal(false);

  first = signal(0);
  pageSize = signal(10);
  totalRecords = signal(0);

  skeletonItems = Array.from({ length: 10 }, (_, i) => i);

  quickFilters = [
    { label: 'All members', value: 'all' },
    { label: 'Nearby', value: 'nearby' },
    { label: 'New members', value: 'new' },
    { label: 'Online', value: 'online' },
  ];

  constructor() {
    this.loadMembers();
  }

  loadMembers() {
    this.loading.set(true);

    this.membersService
      .getAll(
        //   {
        //   search: this.search(),
        //   filter: this.activeQuickFilter(),
        //   first: this.first(),
        //   rows: this.pageSize(),
        // }
      )
      .subscribe({
        next: (pagedResult) => {
          this.members.set(pagedResult.items);
          this.totalRecords.set(pagedResult.totalCount);
          this.loading.set(false);
        },
        error: (error) => {
          console.log(error);
          // this.members.set([]);
          // this.totalRecords.set(0);
          this.loading.set(false);
        },
      });
  }

  onSearchChange(value: string): void {
    this.search.set(value);
    this.resetPagination();
    this.loadMembers();
  }

  onQuickFilterChange(value: string): void {
    this.activeQuickFilter.set(value);
    this.resetPagination();
    this.loadMembers();
  }

  onPageChange(event: PaginatorState): void {
    this.first.set(event.first ?? 0);
    this.pageSize.set(event.rows ?? 12);

    // Existing search and filters remain unchanged.
    this.loadMembers();
  }

  resetPagination(): void {
    this.first.set(0);
  }

  clearFilters(): void {
    this.search.set('');
    this.activeQuickFilter.set('all');

    this.resetPagination();
    this.loadMembers();
  }

  onLikeChange(event: { id: string; isLiked: boolean }): void {
    const previousMembers = this.members();

    // Optimistic UI update.
    this.members.update((items) =>
      items.map((member) =>
        member.id === event.id ? { ...member, isLiked: event.isLiked } : member,
      ),
    );

    // Synchronize with API.
    // this.membersService.toggleLike(event.id, event.isLiked).subscribe({
    //   error: () => {
    //     // Roll back if the request fails.
    //     this.members.set(previousMembers);
    //   },
    // });
  }
}
