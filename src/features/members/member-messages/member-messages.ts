import { DatePipe } from '@angular/common';
import { Component, inject, OnDestroy, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { EMPTY, merge, Subscription } from 'rxjs';
import { AuthService } from '../../../core/services/auth-service';
import { MembersService } from '../../../core/services/members-service';
import { MessagingService } from '../../../core/services/messaging-service';
import { PresenceService } from '../../../core/services/presence-service';
import { ReadMessage } from '../../../core/types/message';

@Component({
  imports: [DatePipe, FormsModule, RouterLink],
  selector: 'app-member-messages',
  styleUrl: './member-messages.css',
  templateUrl: './member-messages.html',
})
export class MemberMessages implements OnInit, OnDestroy {
  private readonly route = inject(ActivatedRoute);
  private readonly auth = inject(AuthService);
  private readonly members = inject(MembersService);
  protected readonly messaging = inject(MessagingService);
  protected readonly presence = inject(PresenceService);

  readonly memberId = signal('');
  readonly memberName = signal('Conversation');
  readonly memberImageUrl = signal<string | null>(null);
  readonly draft = signal('');
  readonly loading = signal(true);
  readonly loadingOlder = signal(false);
  readonly sending = signal(false);
  readonly error = signal<string | null>(null);
  readonly sendError = signal<string | null>(null);
  readonly pageNumber = signal(1);
  readonly totalPages = signal(1);
  private routeSubscription?: Subscription;

  get messages() {
    return this.messaging.messagesByMember()[this.memberId()] ?? [];
  }

  get currentMemberId() {
    return this.auth.currentUser()?.id;
  }

  ngOnInit() {
    this.routeSubscription = merge(
      this.route.paramMap,
      this.route.parent?.paramMap ?? EMPTY,
    ).subscribe(() => {
      const id =
        this.route.snapshot.paramMap.get('id') ?? this.route.parent?.snapshot.paramMap.get('id');
      if (id && id !== this.memberId()) this.openConversation(id);
    });
  }

  ngOnDestroy() {
    this.routeSubscription?.unsubscribe();
    this.messaging.setActiveConversation(null);
  }

  async loadOlder() {
    const nextPage = this.pageNumber() + 1;
    if (nextPage > this.totalPages() || this.loadingOlder()) return;
    this.loadingOlder.set(true);
    try {
      const page = await this.messaging.loadMessages(this.memberId(), nextPage);
      this.pageNumber.set(page.pageNumber);
      this.totalPages.set(page.totalPages);
    } catch {
      this.error.set('Could not load older messages. Try again.');
    } finally {
      this.loadingOlder.set(false);
    }
  }

  onComposerKeydown(event: KeyboardEvent) {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault();
      void this.sendMessage();
    }
  }

  async sendMessage() {
    const content = this.draft().trim();
    if (!content || content.length > 2000 || this.sending()) return;
    this.sending.set(true);
    this.sendError.set(null);
    try {
      await this.messaging.sendMessage(this.memberId(), content);
      this.draft.set('');
    } catch (error) {
      this.sendError.set(
        error instanceof Error ? error.message : 'Message could not be sent. Please try again.',
      );
    } finally {
      this.sending.set(false);
    }
  }

  isMine(message: ReadMessage) {
    return message.senderId === this.currentMemberId;
  }

  private async openConversation(memberId: string) {
    this.memberId.set(memberId);
    this.messaging.setActiveConversation(memberId);
    this.loading.set(true);
    this.error.set(null);
    this.pageNumber.set(1);
    this.totalPages.set(1);

    const summary = this.messaging.conversations().find((item) => item.memberId === memberId);
    this.memberName.set(summary?.memberName ?? 'Conversation');
    this.memberImageUrl.set(summary?.memberImageUrl ?? null);
    if (!summary) {
      this.members.getById(memberId).subscribe({
        next: (member) => {
          if (this.memberId() === memberId) {
            this.memberName.set(member.name);
            this.memberImageUrl.set(member.imageUrl ?? null);
          }
        },
      });
    }

    try {
      const page = await this.messaging.loadMessages(memberId);
      this.pageNumber.set(page.pageNumber);
      this.totalPages.set(page.totalPages);
      if (
        this.messaging
          .conversations()
          .some(
            (conversation) => conversation.memberId === memberId && conversation.unreadCount > 0,
          ) ||
        page.items.some(
          (message) => message.recipientId === this.currentMemberId && !message.dateRead,
        )
      ) {
        await this.messaging.markAsRead(memberId);
      }
    } catch {
      this.error.set('Could not load the conversation or mark its messages as read. Try again.');
    } finally {
      this.loading.set(false);
    }
  }
}
