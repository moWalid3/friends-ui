import { Routes } from '@angular/router';
import { App } from './app';
import { UiTest } from '../shared/ui-test/ui-test';
import { Home } from '../features/home/home';

export const routes: Routes = [
  {
    path: '',
    component: Home,
  },
  {
    path: 'test',
    component: UiTest,
  },
];
