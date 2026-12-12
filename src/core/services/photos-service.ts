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

  uploadPhoto(file: File) {
    const formData = new FormData();
    formData.append('file', file);
    return this.http.post<Photo>(`${this.baseUrl}/photos`, formData);
  }

  setMainPhoto(photoId: string) {
    return this.http.put<void>(`${this.baseUrl}/photos/${photoId}/set-main`, {});
  }

  deletePhoto(photoId: string) {
    return this.http.delete<void>(`${this.baseUrl}/photos/${photoId}`);
  }
}
