import { Component, inject, OnInit } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { MenuItem } from '@openng/optimus-ui/api';
import { AvatarModule } from '@openng/optimus-ui/avatar';
import { BadgeModule } from '@openng/optimus-ui/badge';
import { ButtonModule } from '@openng/optimus-ui/button';
import { InputTextModule } from '@openng/optimus-ui/inputtext';
import { MenuModule } from '@openng/optimus-ui/menu';
import { MenubarModule } from '@openng/optimus-ui/menubar';
import { RippleModule } from '@openng/optimus-ui/ripple';
import { TooltipModule } from '@openng/optimus-ui/tooltip';

import { AuthService } from '../../core/services/auth-service';
import { ThemeService } from '../../core/services/theme-service';

@Component({
  imports: [
    AvatarModule,
    BadgeModule,
    MenubarModule,
    InputTextModule,
    RippleModule,
    TooltipModule,
    MenuModule,
    RouterLink,
    RouterLinkActive,
    ButtonModule,
  ],
  selector: 'app-nav',
  styleUrl: './nav.css',
  templateUrl: './nav.html',
})
export class Nav implements OnInit {
  protected themeService = inject(ThemeService);
  protected authService = inject(AuthService);

  items: MenuItem[] | undefined;

  avatarItems: MenuItem[] | undefined;

  ngOnInit() {
    this.items = [
      {
        label: 'Home',
        routerLink: '/',
      },
      {
        label: 'Members',
        routerLink: '/members',
      },
      {
        label: 'Messages',
        routerLink: '/messages',
      },
      {
        label: 'Likes',
        routerLink: '/likes',
      },
    ];

    this.avatarItems = [
      {
        label: 'My profile',
        icon: 'pi pi-pencil',
        routerLink: '/profile',
      },
      {
        label: 'Sign out',
        icon: 'pi pi-sign-out',
        command: () => {
          this.authService.logout();
        },
      },
    ];
  }
}
