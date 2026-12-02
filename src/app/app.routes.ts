import { Routes } from '@angular/router';
import { Home } from '../features/home/home';
import { UiTest } from '../shared/ui-test/ui-test';
import { SignIn } from '../features/auth/sign-in/sign-in';
import { SignUp } from '../features/auth/sign-up/sign-up';

export const routes: Routes = [
  {
    path: '',
    component: Home,
  },
  {
    path: 'test',
    component: UiTest,
  },
  {
    path: 'sign-in',
    component: SignIn,
  },
  {
    path: 'sign-up',
    component: SignUp,
  },
];
