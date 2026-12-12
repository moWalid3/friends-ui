import { effect, inject, OnDestroy, Service, signal } from '@angular/core';
import type { HubConnection } from '@microsoft/signalr';
import { environment } from '../../environments/environment';
import { AuthService } from './auth-service';

@Service()
export class PresenceService implements OnDestroy {
  private readonly auth = inject(AuthService);
  private readonly baseUrl = environment.baseUrl;
  private connection?: HubConnection;
  private connectedMemberId?: string;
  private lifecycleRun = 0;

  readonly onlineMemberIds = signal<Set<string>>(new Set());
  readonly status = signal<'disconnected' | 'connecting' | 'connected' | 'reconnecting' | 'error'>(
    'disconnected',
  );

  constructor() {
    effect(() => {
      const user = this.auth.currentUser();
      if (!user) {
        this.connectedMemberId = undefined;
        this.lifecycleRun++;
        void this.stopConnection();
        this.onlineMemberIds.set(new Set());
        return;
      }

      if (this.connectedMemberId !== user.id) {
        this.connectedMemberId = user.id;
        this.onlineMemberIds.set(new Set());
        void this.startConnection();
      }
    });
  }

  ngOnDestroy() {
    this.lifecycleRun++;
    void this.stopConnection();
  }

  isOnline(memberId: string | null | undefined) {
    return !!memberId && this.onlineMemberIds().has(memberId);
  }

  async refreshOnlineMembers() {
    const connection = this.connection;
    if (!connection || connection.state !== 'Connected') return;
    const ids = await connection.invoke<string[]>('GetOnlineMembers');
    if (this.connection === connection) this.onlineMemberIds.set(new Set(ids));
  }

  async reconnect() {
    await this.startConnection();
  }

  private async startConnection() {
    const run = ++this.lifecycleRun;
    await this.stopConnection();
    const memberId = this.auth.currentUser()?.id;
    if (!memberId || run !== this.lifecycleRun) return;

    const { HubConnectionBuilder } = await import('@microsoft/signalr');
    if (run !== this.lifecycleRun || this.auth.currentUser()?.id !== memberId) return;
    const isActiveSession = () =>
      run === this.lifecycleRun && this.auth.currentUser()?.id === memberId;
    const connection = new HubConnectionBuilder()
      .withUrl(`${this.baseUrl}/hubs/presence`, {
        accessTokenFactory: () => this.auth.currentUser()?.token ?? '',
      })
      .withAutomaticReconnect()
      .build();

    this.connection = connection;
    connection.on('OnlineMembers', (ids: string[]) => {
      if (isActiveSession()) this.onlineMemberIds.set(new Set(ids));
    });
    connection.on('UserIsOnline', (id: string) => {
      if (isActiveSession()) this.changeOnline(id, true);
    });
    connection.on('UserIsOffline', (id: string) => {
      if (isActiveSession()) this.changeOnline(id, false);
    });
    connection.onreconnecting(() => {
      if (isActiveSession()) this.status.set('reconnecting');
    });
    connection.onreconnected(async () => {
      if (!isActiveSession()) return;
      this.status.set('connected');
      await this.refreshOnlineMembers().catch(() => undefined);
    });
    connection.onclose(() => {
      if (isActiveSession()) this.status.set('disconnected');
    });

    this.status.set('connecting');
    try {
      await connection.start();
      if (!isActiveSession()) return;
      this.status.set('connected');
      await this.refreshOnlineMembers();
    } catch {
      if (isActiveSession()) this.status.set('error');
    }
  }

  private async stopConnection() {
    const connection = this.connection;
    this.connection = undefined;
    if (connection) await connection.stop().catch(() => undefined);
    this.status.set('disconnected');
  }

  private changeOnline(memberId: string, online: boolean) {
    this.onlineMemberIds.update((ids) => {
      const updated = new Set(ids);
      if (online) updated.add(memberId);
      else updated.delete(memberId);
      return updated;
    });
  }
}
