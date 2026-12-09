import { Component, input, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Button } from '@openng/optimus-ui/button';
import { InputTextModule } from '@openng/optimus-ui/inputtext';

@Component({
  imports: [Button, InputTextModule, FormsModule],
  selector: 'app-member-messages',
  styleUrl: './member-messages.css',
  templateUrl: './member-messages.html',
})
export class MemberMessages {
  memberId = input<string>();
  messages = signal<any[]>([]);
  newMessage: any;
  sendMessage() {
    throw new Error('Method not implemented.');
  }
}
