import { Component, inject, OnInit } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { AuthService } from '../../../core/services/auth-service';
import { MembersService } from '../../../core/services/members-service';

@Component({
  imports: [RouterLink, RouterLinkActive, RouterOutlet],
  selector: 'app-profile-layout',
  templateUrl: './profile-layout.html',
})
export class ProfileLayout implements OnInit {
  protected authService = inject(AuthService);
  protected membersService = inject(MembersService);

  ngOnInit() {
    const memberId = this.authService.currentUser()?.id;
    if (memberId) this.membersService.getById(memberId).subscribe();
  }
}
