import { Routes } from '@angular/router';
import { authGuard } from '../core/guards/auth-guard';
import { guestGuard } from '../core/guards/guest-guard';
import { roleGuard } from '../core/guards/role-guard';
import { SignIn } from '../features/auth/sign-in/sign-in';
import { Home } from '../features/home/home';
import { MemberList } from '../features/members/member-list/member-list';

export const routes: Routes = [
  {
    path: '',
    component: Home,
  },
  {
    path: '',
    canActivate: [authGuard],
    children: [
      {
        path: 'members',
        component: MemberList,
      },
      {
        path: 'messages',
        loadComponent: () =>
          import('../features/messages/messages-page').then((mod) => mod.MessagesPage),
        children: [
          {
            path: ':id',
            loadComponent: () =>
              import('../features/members/member-messages/member-messages').then(
                (mod) => mod.MemberMessages,
              ),
          },
        ],
      },
      {
        path: 'profile',
        loadComponent: () =>
          import('../features/profile/profile-layout/profile-layout').then(
            (mod) => mod.ProfileLayout,
          ),
        children: [
          {
            path: '',
            redirectTo: 'edit',
            pathMatch: 'full',
          },
          {
            path: 'edit',
            loadComponent: () =>
              import('../features/profile/profile-edit/profile-edit').then(
                (mod) => mod.ProfileEdit,
              ),
          },
          {
            path: 'photos',
            loadComponent: () =>
              import('../features/profile/profile-photos/profile-photos').then(
                (mod) => mod.ProfilePhotos,
              ),
          },
        ],
      },
      {
        path: 'members/:id',
        loadComponent: () =>
          import('../features/members/member-detailed/member-detailed').then(
            (mod) => mod.MemberDetailed,
          ),
        children: [
          {
            path: '',
            redirectTo: 'profile',
            pathMatch: 'full',
          },
          {
            path: 'profile',
            loadComponent: () =>
              import('../features/members/member-profile/member-profile').then(
                (mod) => mod.MemberProfile,
              ),
          },
          {
            path: 'photos',
            loadComponent: () =>
              import('../features/members/member-photos/member-photos').then(
                (mod) => mod.MemberPhotos,
              ),
          },
          {
            path: 'messages',
            loadComponent: () =>
              import('../features/members/member-messages/member-messages').then(
                (mod) => mod.MemberMessages,
              ),
          },
        ],
      },
      {
        path: 'likes',
        loadChildren: () =>
          import('../features/likes/likes.routes').then((mod) => mod.LIKES_ROUTES),
      },
      {
        path: 'admin/users',
        canActivate: [roleGuard('Admin')],
        loadComponent: () =>
          import('../features/admin/user-management/user-management').then(
            (mod) => mod.UserManagement,
          ),
      },
      {
        path: 'admin/photos',
        canActivate: [roleGuard('Admin', 'Moderator')],
        loadComponent: () =>
          import('../features/admin/photo-moderation/photo-moderation').then(
            (mod) => mod.PhotoModeration,
          ),
      },
    ],
  },
  {
    path: 'sign-in',
    component: SignIn,
    runGuardsAndResolvers: 'always',
    canActivate: [guestGuard],
  },
  {
    path: 'sign-up',
    loadComponent: () => import('../features/auth/sign-up/sign-up').then((mod) => mod.SignUp),
    runGuardsAndResolvers: 'always',
    canActivate: [guestGuard],
  },
  {
    path: 'server-error',
    loadComponent: () =>
      import('../shared/server-error/server-error').then((mod) => mod.ServerError),
  },
  {
    path: '**',
    loadComponent: () => import('../shared/not-found/not-found').then((mod) => mod.NotFound),
  },
];
