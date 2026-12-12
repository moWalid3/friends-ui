import { DatePipe } from '@angular/common';
import { Component, inject } from '@angular/core';
import { RouterLink, RouterOutlet } from '@angular/router';
import { Button } from '@openng/optimus-ui/button';
import { TooltipModule } from '@openng/optimus-ui/tooltip';

import { MessagingService } from '../../core/services/messaging-service';
import { PresenceService } from '../../core/services/presence-service';

@Component({
  imports: [DatePipe, RouterLink, RouterOutlet, TooltipModule, Button],
  selector: 'app-messages-page',
  templateUrl: './messages-page.html',
})
export class MessagesPage {
  protected readonly messaging = inject(MessagingService);
  protected readonly presence = inject(PresenceService);

  refresh() {
    this.messaging.loadConversations();
  }
}
