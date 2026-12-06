import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Button } from '@openng/optimus-ui/button';

@Component({
  imports: [Button, RouterLink],
  selector: 'app-server-error',
  styleUrl: './server-error.css',
  templateUrl: './server-error.html',
  host: {
    class: 'grow flex gap-4 flex-col justify-center items-center',
  },
})
export class ServerError {}
