import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { ToastModule } from '@openng/optimus-ui/toast';

import { Nav } from '../layout/nav/nav';
import { LoadingBar } from '../shared/loading-bar/loading-bar';

@Component({
  imports: [RouterOutlet, Nav, LoadingBar, ToastModule],
  selector: 'app-root',
  styleUrl: './app.css',
  templateUrl: './app.html',
  host: {
    class: 'min-h-dvh flex flex-col',
  },
  providers: [],
})
export class App {}
