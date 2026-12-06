import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ButtonModule } from '@openng/optimus-ui/button';
import { AuthService } from '../../core/services/auth-service';

@Component({
  imports: [ButtonModule, RouterLink],
  selector: 'app-home',
  styleUrl: './home.css',
  templateUrl: './home.html',
  host: {
    class: 'grow flex flex-col justify-center items-center mb-10',
  },
})
export class Home {
  protected authService = inject(AuthService);
}
