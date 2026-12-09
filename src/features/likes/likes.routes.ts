import { Routes } from '@angular/router';

import { LikesLayout } from './likes-layout/likes-layout';
import { MutualLikes } from './mutual-likes/mutual-likes';
import { ReceivedLikes } from './received-likes/received-likes';
import { SentLikes } from './sent-likes/sent-likes';

export const LIKES_ROUTES: Routes = [
  {
    path: '',
    component: LikesLayout,
    children: [
      {
        path: '',
        redirectTo: 'sent',
        pathMatch: 'full',
      },
      {
        path: 'sent',
        component: SentLikes,
      },
      {
        path: 'received',
        component: ReceivedLikes,
      },
      {
        path: 'mutual',
        component: MutualLikes,
      },
    ],
  },
];
