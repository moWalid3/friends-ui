import { Routes } from '@angular/router';
import { App } from './app';
import { UiTest } from '../shared/ui-test/ui-test';

export const routes: Routes = [
  {
    path: '',
    component: App,
  },
  {
    path: 'test',
    component: UiTest,
  },
];
