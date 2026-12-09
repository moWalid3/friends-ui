import { HttpClient } from '@angular/common/http';
import { inject, Service } from '@angular/core';
import { map, tap } from 'rxjs';
import { environment } from '../../environments/environment';
import { Member } from '../types/member';
import { PagedResult } from '../types/paged-result';
import { LikesService } from './likes-service';

@Service()
export class MembersService {
  private likesService = inject(LikesService);
  private http = inject(HttpClient);
  private baseUrl = environment.baseUrl;

  getAll() {
    return this.http.get<Member[]>(`${this.baseUrl}/members`, { observe: 'response' }).pipe(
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
}
