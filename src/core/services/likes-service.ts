import { HttpClient, HttpParams } from '@angular/common/http';
import { inject, Service, signal } from '@angular/core';
import { map, tap } from 'rxjs';

import { environment } from '../../environments/environment';
import { Member } from '../types/member';
import { PagedResult } from '../types/paged-result';

@Service()
export class LikesService {
  private http = inject(HttpClient);
  private baseUrl = environment.baseUrl;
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

    return this.http.post(`${this.baseUrl}/likes/${targetMemberId}`, {}).pipe(
      tap({
        error: () => this._likedMemberIds.set(likedMemberIdsBefore),
      }),
    );
  }

  getSentLikes(pageNumber = 1, pageSize = 10) {
    return this.http
      .get<Member[]>(`${this.baseUrl}/likes/sent`, {
        observe: 'response',
        params: new HttpParams().set('pageNumber', pageNumber).set('pageSize', pageSize),
      })
      .pipe(
        map((res) => {
          const totalCount = Number(res.headers.get('X-Total-Count') ?? 0);
          const totalPages = Number(res.headers.get('X-Total-Pages') ?? 0);

          const result: PagedResult<Member> = {
            items: res.body ?? [],
            totalCount,
            totalPages,
          };

          return result;
        }),
        tap({
          next: (result) => {
            this._likedMemberIds.set(result.items.map((member) => member.id));
          },
        }),
      );
  }

  getReceivedLikes(pageNumber = 1, pageSize = 10) {
    return this.http
      .get<Member[]>(`${this.baseUrl}/likes/received`, {
        observe: 'response',
        params: new HttpParams().set('pageNumber', pageNumber).set('pageSize', pageSize),
      })
      .pipe(
        map((res) => {
          const totalCount = Number(res.headers.get('X-Total-Count') ?? 0);
          const totalPages = Number(res.headers.get('X-Total-Pages') ?? 0);

          const result: PagedResult<Member> = {
            items: res.body ?? [],
            totalCount,
            totalPages,
          };

          return result;
        }),
      );
  }

  getMutualLikes(pageNumber = 1, pageSize = 10) {
    return this.http
      .get<Member[]>(`${this.baseUrl}/likes/mutual`, {
        observe: 'response',
        params: new HttpParams().set('pageNumber', pageNumber).set('pageSize', pageSize),
      })
      .pipe(
        map((res) => {
          const totalCount = Number(res.headers.get('X-Total-Count') ?? 0);
          const totalPages = Number(res.headers.get('X-Total-Pages') ?? 0);

          const result: PagedResult<Member> = {
            items: res.body ?? [],
            totalCount,
            totalPages,
          };

          return result;
        }),
      );
  }
}
