import { HttpClient } from '@angular/common/http';
import { inject, Service, signal } from '@angular/core';
import { tap } from 'rxjs';

import { environment } from '../../environments/environment';

@Service()
export class LikesService {
  private http = inject(HttpClient);
  private apiUrl = environment.apiUrl;
  private _likedMemberIds = signal<string[]>([]);
  likedMemberIds = this._likedMemberIds.asReadonly();

  setLikedMemberIds(memberIds: string[]) {
    this._likedMemberIds.set(memberIds);
  }

  clearLikedMemberIds() {
    this._likedMemberIds.set([]);
  }

  isMemberLiked(memberId: string) {
    return this._likedMemberIds().includes(memberId);
  }

  toggleLike(targetMemberId: string) {
    const likedMemberIdsBefore = this._likedMemberIds();

    if (this.isMemberLiked(targetMemberId)) {
      this._likedMemberIds.update((ids) => ids.filter((x) => x !== targetMemberId));
    } else {
      this._likedMemberIds.update((ids) => [...ids, targetMemberId]);
    }

    return this.http.post(`${this.apiUrl}/likes/${targetMemberId}`, {}).pipe(
      tap({
        error: () => this._likedMemberIds.set(likedMemberIdsBefore),
      }),
    );
  }
}
