import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { LikesTabs } from '../likes-tabs/likes-tabs';

@Component({
  imports: [RouterOutlet, LikesTabs],
  selector: 'app-likes-layout',
  styleUrl: './likes-layout.css',
  templateUrl: './likes-layout.html',
})
export class LikesLayout {}
