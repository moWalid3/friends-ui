import { DatePipe } from '@angular/common';
import { Component, inject } from '@angular/core';

import { MembersService } from '../../../core/services/members-service';
import { TimeAgoPipe } from '../../../core/pipes/time-ago-pipe';

@Component({
  imports: [DatePipe, TimeAgoPipe],
  selector: 'app-member-profile',
  styleUrl: './member-profile.css',
  templateUrl: './member-profile.html',
})
export class MemberProfile {
  protected membersService = inject(MembersService);
}
