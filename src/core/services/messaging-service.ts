import { HttpClient, HttpParams } from '@angular/common/http';
import { effect, inject, OnDestroy, Service, signal } from '@angular/core';
import type { HubConnection } from '@microsoft/signalr';
import { firstValueFrom } from 'rxjs';

import { environment } from '../../environments/environment';
import { MessagePage, MessagesReadResult, ReadConversation, ReadMessage } from '../types/message';
import { AuthService } from './auth-service';

@Service()
export class MessagingService implements OnDestroy {
  private readonly auth = inject(AuthService);
  private readonly http = inject(HttpClient);
  private readonly baseUrl = environment.baseUrl;
  private chatConnection?: HubConnection;
  private connectedMemberId?: string;
  private readonly markingRead = new Set<string>();

  readonly conversations = signal<ReadConversation[]>([]);
  readonly conversationsLoading = signal(false);
  readonly conversationsError = signal<string | null>(null);
  readonly messagesByMember = signal<Record<string, ReadMessage[]>>({});
  readonly activeConversationId = signal<string | null>(null);
  readonly chatStatus = signal<
    'disconnected' | 'connecting' | 'connected' | 'reconnecting' | 'error'
  >('disconnected');
  readonly connectionError = signal<string | null>(null);
  readonly readError = signal<string | null>(null);
  private conversationRequestId = 0;
  private lifecycleRun = 0;

  constructor() {
    effect(() => {
      const user = this.auth.currentUser();
      if (!user) {
        this.connectedMemberId = undefined;
        this.lifecycleRun++;
        void this.stopConnections();
        this.clearState();
        return;
      }

      if (this.connectedMemberId !== user.id) {
        this.connectedMemberId = user.id;
        this.clearState();
        void this.startConnections();
        this.loadConversations();
      }
    });
  }

  ngOnDestroy() {
    this.lifecycleRun++;
    void this.stopConnections();
  }

  loadConversations() {
    const requestId = ++this.conversationRequestId;
    this.conversationsLoading.set(true);
    this.http.get<ReadConversation[]>(`${this.baseUrl}/messages/conversations`).subscribe({
      next: (conversations) => {
        if (requestId === this.conversationRequestId && this.auth.currentUser()) {
          this.conversations.set(conversations);
          this.conversationsError.set(null);
        }
        if (requestId === this.conversationRequestId) this.conversationsLoading.set(false);
      },
      error: () => {
        if (requestId === this.conversationRequestId) {
          this.conversationsError.set('Could not load your conversations. Try again.');
          this.conversationsLoading.set(false);
        }
      },
    });
  }

  loadMessages(memberId: string, pageNumber = 1, pageSize = 50) {
    const params = new HttpParams().set('pageNumber', pageNumber).set('pageSize', pageSize);
    return firstValueFrom(
      this.http.get<ReadMessage[]>(`${this.baseUrl}/messages/${encodeURIComponent(memberId)}`, {
        observe: 'response',
        params,
      }),
    ).then((response) => {
      const page: MessagePage = {
        items: response.body ?? [],
        pageNumber,
        totalCount: Number(response.headers.get('X-Total-Count') ?? 0),
        totalPages: Number(response.headers.get('X-Total-Pages') ?? 1),
      };
      this.mergeMessages(memberId, page.items);
      return page;
    });
  }

  async sendMessage(recipientId: string, content: string) {
    const trimmed = content.trim();
    if (!trimmed || trimmed.length > 2000)
      throw new Error('Messages must be 1 to 2000 characters.');
    if (!recipientId || recipientId === this.auth.currentUser()?.id)
      throw new Error('Choose a valid recipient.');
    if (!this.chatConnection || this.chatConnection.state !== 'Connected') {
      throw new Error('Chat is reconnecting. Please try sending again.');
    }

    const message = await this.chatConnection.invoke<ReadMessage>('SendMessage', {
      recipientId,
      content: trimmed,
    });
    this.receiveMessage(message);
    return message;
  }

  async markAsRead(memberId: string) {
    if (!memberId || this.markingRead.has(memberId)) return;
    this.markingRead.add(memberId);
    let succeeded = false;
    try {
      const result =
        this.chatConnection?.state === 'Connected'
          ? await this.chatConnection.invoke<MessagesReadResult>('MarkAsRead', memberId)
          : await firstValueFrom(
              this.http.post<MessagesReadResult>(
                `${this.baseUrl}/messages/${encodeURIComponent(memberId)}/read`,
                {},
              ),
            );
      this.applyReadResult(result);
      succeeded = true;
      this.readError.set(null);
    } catch (error) {
      this.readError.set('Messages could not be marked as read. Try again.');
      throw error;
    } finally {
      this.markingRead.delete(memberId);
      const currentId = this.auth.currentUser()?.id;
      const unreadRemains = (this.messagesByMember()[memberId] ?? []).some(
        (message) =>
          message.senderId === memberId && message.recipientId === currentId && !message.dateRead,
      );
      if (succeeded && unreadRemains && this.activeConversationId() === memberId) {
        queueMicrotask(() => void this.markAsRead(memberId).catch(() => undefined));
      }
    }
  }

  async reconnect() {
    this.connectionError.set(null);
    await this.startConnections();
  }

  private async startConnections() {
    const run = ++this.lifecycleRun;
    await this.stopConnections();
    const memberId = this.auth.currentUser()?.id;
    if (!memberId || run !== this.lifecycleRun) return;
    const { HubConnectionBuilder } = await import('@microsoft/signalr');
    if (run !== this.lifecycleRun || this.auth.currentUser()?.id !== memberId) return;
    const isActiveSession = () =>
      run === this.lifecycleRun && this.auth.currentUser()?.id === memberId;

    const createConnection = (path: string) =>
      new HubConnectionBuilder()
        .withUrl(`${this.baseUrl}${path}`, {
          accessTokenFactory: () => this.auth.currentUser()?.token ?? '',
        })
        .withAutomaticReconnect()
        .build();

    const chat = createConnection('/hubs/chat');
    this.chatConnection = chat;
    chat.on('ReceiveMessage', (message: ReadMessage) => {
      if (isActiveSession()) this.receiveMessage(message);
    });
    chat.on('MessagesRead', (result: MessagesReadResult) => {
      if (isActiveSession()) this.applyReadResult(result);
    });
    chat.onreconnecting(() => {
      if (isActiveSession()) this.chatStatus.set('reconnecting');
    });
    chat.onreconnected(() => {
      if (isActiveSession()) {
        this.chatStatus.set('connected');
        this.connectionError.set(null);
      }
    });
    chat.onclose(() => {
      if (isActiveSession()) {
        this.chatStatus.set('disconnected');
        this.connectionError.set('Chat connection closed. Retry to reconnect.');
      }
    });

    this.chatStatus.set('connecting');
    const [chatResult] = await Promise.allSettled([chat.start()]);
    if (!isActiveSession()) return;
    if (chatResult.status === 'fulfilled') this.chatStatus.set('connected');
    else this.chatStatus.set('error');
    if (chatResult.status === 'rejected') {
      this.connectionError.set('A live connection could not be established. Retry to reconnect.');
    }
  }

  private async stopConnections() {
    const connection = this.chatConnection;
    this.chatConnection = undefined;
    if (connection) await connection.stop().catch(() => undefined);
    this.chatStatus.set('disconnected');
  }

  private receiveMessage(message: ReadMessage) {
    const currentId = this.auth.currentUser()?.id;
    if (!currentId) return;
    const otherMemberId = message.senderId === currentId ? message.recipientId : message.senderId;
    const alreadyKnown = (this.messagesByMember()[otherMemberId] ?? []).some(
      (existing) => existing.id === message.id,
    );
    this.mergeMessages(otherMemberId, [message]);

    this.conversations.update((current) => {
      const isIncoming = message.recipientId === currentId;
      const existing = current.find((conversation) => conversation.memberId === otherMemberId);
      const summary: ReadConversation = {
        memberId: otherMemberId,
        memberName: message.senderId === currentId ? message.recipientName : message.senderName,
        memberImageUrl:
          message.senderId === currentId ? message.recipientImageUrl : message.senderImageUrl,
        lastMessage: message,
        unreadCount: Math.max(
          0,
          (existing?.unreadCount ?? 0) + (isIncoming && !alreadyKnown ? 1 : 0),
        ),
      };
      return [
        summary,
        ...current.filter((conversation) => conversation.memberId !== otherMemberId),
      ];
    });

    if (message.recipientId === currentId && this.activeConversationId() === otherMemberId) {
      void this.markAsRead(otherMemberId).catch(() => undefined);
    }
  }

  setActiveConversation(memberId: string | null) {
    this.activeConversationId.set(memberId);
    this.readError.set(null);
  }

  private mergeMessages(memberId: string, incoming: ReadMessage[]) {
    this.messagesByMember.update((all) => {
      const merged = new Map((all[memberId] ?? []).map((message) => [message.id, message]));
      incoming.forEach((message) =>
        merged.set(message.id, { ...merged.get(message.id), ...message }),
      );
      const messages = [...merged.values()].sort(
        (left, right) =>
          new Date(left.messageSent).getTime() - new Date(right.messageSent).getTime(),
      );
      return { ...all, [memberId]: messages };
    });
  }

  private applyReadResult(result: MessagesReadResult) {
    const currentId = this.auth.currentUser()?.id;
    const memberId = result.senderId === currentId ? result.recipientId : result.senderId;
    this.messagesByMember.update((all) => ({
      ...all,
      [memberId]: (all[memberId] ?? []).map((message) =>
        message.senderId === result.senderId && message.recipientId === result.recipientId
          ? { ...message, dateRead: result.dateRead }
          : message,
      ),
    }));
    if (result.recipientId === currentId) {
      this.conversations.update((items) =>
        items.map((item) =>
          item.memberId === result.senderId ? { ...item, unreadCount: 0 } : item,
        ),
      );
    }
  }

  private clearState() {
    this.conversations.set([]);
    this.conversationRequestId++;
    this.conversationsLoading.set(false);
    this.conversationsError.set(null);
    this.messagesByMember.set({});
    this.connectionError.set(null);
    this.readError.set(null);
    this.markingRead.clear();
    this.activeConversationId.set(null);
  }
}
