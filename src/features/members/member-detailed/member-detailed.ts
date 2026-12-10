import { Component, inject, input, OnInit } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { MembersService } from '../../../core/services/members-service';
import { MemberProfileHeader } from '../member-profile-header/member-profile-header';

@Component({
  imports: [RouterOutlet, MemberProfileHeader],
  selector: 'app-member-detailed',
  styleUrl: './member-detailed.css',
  templateUrl: './member-detailed.html',
})
export class MemberDetailed implements OnInit {
  private membersService = inject(MembersService);
  id = input.required<string>();

  ngOnInit() {
    this.membersService.getById(this.id()).subscribe();
  }

  onLikeChange(isLiked: boolean): void {
    // const previous = this.member();

    // this.member.update((member) => ({
    //   ...member,
    //   isLiked,
    // }));

    // this.membersService.toggleLike(previous.id, isLiked).subscribe({
    //   error: () => this.member.set(previous),
    // });
  }
}
