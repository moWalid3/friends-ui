import { HttpClient } from '@angular/common/http';
import { inject, Service } from '@angular/core';
import { environment } from '../../environments/environment';
import { Photo } from '../types/photo';

@Service()
export class PhotosService {
  private http = inject(HttpClient);
  private baseUrl = environment.baseUrl;

  getMemberPhotos(memberId: string) {
    return this.http.get<Photo[]>(`${this.baseUrl}/photos/${memberId}`);
  }
}
