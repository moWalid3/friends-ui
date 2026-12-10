import { Component, inject, OnDestroy, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Button } from '@openng/optimus-ui/button';
import { DrawerModule } from '@openng/optimus-ui/drawer';
import { InputNumberModule } from '@openng/optimus-ui/inputnumber';
import { InputTextModule } from '@openng/optimus-ui/inputtext';
import { PaginatorModule } from '@openng/optimus-ui/paginator';
import { SelectModule } from '@openng/optimus-ui/select';
import { SkeletonModule } from '@openng/optimus-ui/skeleton';
import { PaginatorState } from '@openng/optimus-ui/types/paginator';

import { MembersService } from '../../../core/services/members-service';
import { Gender } from '../../../core/types/auth';
import { Member, MemberSortBy, MembersQuery, SortDirection } from '../../../core/types/member';
import { MemberCard } from '../member-card/member-card';

@Component({
  imports: [
    MemberCard,
    FormsModule,
    InputTextModule,
    InputNumberModule,
    SelectModule,
    Button,
    SkeletonModule,
    PaginatorModule,
    DrawerModule,
  ],
  selector: 'app-member-list',
  styleUrl: './member-list.css',
  templateUrl: './member-list.html',
})
export class MemberList implements OnDestroy, OnInit {
  private membersService = inject(MembersService);
  private searchDebounceTimer: ReturnType<typeof setTimeout> | undefined;

  members = signal<Member[]>([]);
  loading = signal(false);

  search = signal('');
  appliedFilterDescriptions = signal<string[]>([]);

  filtersVisible = signal(false);

  minAge = signal(18);
  maxAge = signal(99);
  selectedGender = signal<Gender | undefined>(undefined);
  selectedSortBy = signal<MemberSortBy | undefined>(undefined);
  sortDirection = signal(SortDirection.Desc);

  genderOptions = [
    { label: 'Male', value: Gender.Male },
    { label: 'Female', value: Gender.Female },
  ];
  sortByOptions = [
    { label: 'Date joined', value: MemberSortBy.Created },
    { label: 'Last active', value: MemberSortBy.LastActive },
  ];
  sortDirectionOptions = [
    { label: 'Ascending', value: SortDirection.Asc },
    { label: 'Descending', value: SortDirection.Desc },
  ];

  first = signal(0);
  pageSize = signal(10);
  totalRecords = signal(0);

  skeletonItems = Array.from({ length: 10 }, (_, i) => i);

  ngOnInit() {
    this.loadMembers();
  }

  ngOnDestroy(): void {
    this.clearSearchDebounce();
  }

  loadMembers() {
    this.clearSearchDebounce();
    this.loading.set(true);

    const query: MembersQuery = {
      pageSize: this.pageSize(),
      pageNumber: Math.floor(this.first() / this.pageSize()) + 1,
      search: this.search().trim(),
      minAge: this.minAge(),
      maxAge: this.maxAge(),
      gender: this.selectedGender(),
      sortBy: this.selectedSortBy(),
      sortDirection: this.sortDirection(),
    };

    this.appliedFilterDescriptions.set(this.describeAppliedFilters(query));

    this.membersService.getAll(query).subscribe({
      next: (pagedResult) => {
        this.members.set(pagedResult.items);
        this.totalRecords.set(pagedResult.totalCount);
        this.loading.set(false);
      },
      error: (error) => {
        console.log(error);
        this.members.set([]);
        this.totalRecords.set(0);
        this.loading.set(false);
      },
    });
  }

  onSearchChange(value: string): void {
    this.search.set(value);
    this.resetPagination();
    this.clearSearchDebounce();
    this.searchDebounceTimer = setTimeout(() => this.loadMembers(), 300);
  }

  clearSearch(): void {
    this.search.set('');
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

  private clearSearchDebounce(): void {
    if (this.searchDebounceTimer !== undefined) {
      clearTimeout(this.searchDebounceTimer);
      this.searchDebounceTimer = undefined;
    }
  }

  clearFilters(): void {
    this.search.set('');
    this.resetAdvancedFilters();
  }

  private describeAppliedFilters(query: MembersQuery): string[] {
    const descriptions: string[] = [];

    if (query.search) {
      descriptions.push(`Search: "${query.search}"`);
    }

    if (query.minAge !== 18 || query.maxAge !== 99) {
      descriptions.push(`Age: ${query.minAge}-${query.maxAge}`);
    }

    const gender = this.genderOptions.find((option) => option.value === query.gender);
    if (gender) {
      descriptions.push(`Gender: ${gender.label}`);
    }

    const sortBy = this.sortByOptions.find((option) => option.value === query.sortBy);
    if (sortBy) {
      const direction = this.sortDirectionOptions.find(
        (option) => option.value === query.sortDirection,
      );
      descriptions.push(`Sort: ${sortBy.label}${direction ? `, ${direction.label}` : ''}`);
    }

    return descriptions;
  }

  applyAdvancedFilters(): void {
    this.filtersVisible.set(false);
    this.resetPagination();
    this.loadMembers();
  }

  resetAdvancedFilters(): void {
    this.minAge.set(18);
    this.maxAge.set(99);
    this.selectedGender.set(undefined);
    this.selectedSortBy.set(undefined);
    this.sortDirection.set(SortDirection.Desc);
    this.applyAdvancedFilters();
  }
}
