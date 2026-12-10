import { HttpClient, HttpParams } from '@angular/common/http';
import { inject, Service, signal } from '@angular/core';
import { map, tap } from 'rxjs';
import { environment } from '../../environments/environment';
import { Member, MemberDetails, MembersQuery } from '../types/member';
import { PagedResult } from '../types/paged-result';
import { LikesService } from './likes-service';

@Service()
export class MembersService {
  private likesService = inject(LikesService);
  private http = inject(HttpClient);
  private baseUrl = environment.baseUrl;
  private _member = signal<MemberDetails | undefined>(undefined);
  member = this._member.asReadonly();

  getAll(query: MembersQuery) {
    let params = new HttpParams()
      .set('pageSize', query.pageSize)
      .set('pageNumber', query.pageNumber)
      .set('minAge', query.minAge)
      .set('maxAge', query.maxAge)
      .set('sortDirection', query.sortDirection);

    if (query.gender !== undefined) {
      params = params.set('gender', query.gender);
    }

    if (query.sortBy !== undefined) {
      params = params.set('sortBy', query.sortBy);
    }

    if (query.search?.trim()) {
      params = params.set('search', query.search.trim());
    }

    return this.http.get<Member[]>(`${this.baseUrl}/members`, { observe: 'response', params }).pipe(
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
        next: (res) => {
          if (this.likesService.likedMemberIds().length === 0) {
            const likedMemberIds = res.items.reduce((acc, current) => {
              if (current.isLiked) {
                acc.push(current.id);
              }
              return acc;
            }, [] as string[]);

            this.likesService.setLikedMemberIds(likedMemberIds);
          }
        },
      }),
    );
  }

  getById(id: string) {
    return this.http.get<MemberDetails>(`${this.baseUrl}/members/${id}`).pipe(
      tap({
        next: (member) => {
          this._member.set(member);

          if (member.isLiked && !this.likesService.isMemberLiked(member.id)) {
            this.likesService.setLikedMemberIds([...this.likesService.likedMemberIds(), member.id]);
          }
        },
      }),
    );
  }
}
