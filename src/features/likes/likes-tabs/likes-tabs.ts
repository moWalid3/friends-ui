import { Component } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';

@Component({
  imports: [RouterLink, RouterLinkActive],
  selector: 'app-likes-tabs',
  styleUrl: './likes-tabs.css',
  templateUrl: './likes-tabs.html',
})
export class LikesTabs {}
