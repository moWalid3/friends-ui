import { Component } from '@angular/core';
import { ButtonModule } from '@openng/optimus-ui/button';
import { RouterLink } from '@angular/router';

@Component({
  imports: [ButtonModule, RouterLink],
  selector: 'app-home',
  styleUrl: './home.css',
  templateUrl: './home.html',
  host: {
    class: 'grow flex flex-col justify-center items-center mb-10',
  },
})
export class Home {}
