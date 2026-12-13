import { HttpClient } from '@angular/common/http';
import { inject, Service } from '@angular/core';
import { environment } from '../../environments/environment';
import { AdminUser, AppRole, PendingApprovalPhoto } from '../types/admin';

@Service()
export class AdminService {
  private http = inject(HttpClient);
  private baseUrl = environment.baseUrl;

  getUsersWithRoles() {
    return this.http.get<AdminUser[]>(`${this.baseUrl}/admin/users-with-roles`);
  }

  editRoles(userId: string, roles: AppRole[]) {
    return this.http.put<AdminUser>(`${this.baseUrl}/admin/edit-roles/${userId}`, { roles });
  }

  getPendingApprovalPhotos() {
    return this.http.get<PendingApprovalPhoto[]>(`${this.baseUrl}/admin/pending-approval-photos`);
  }

  approvePhoto(photoId: string) {
    return this.http.put<void>(`${this.baseUrl}/admin/approve-photo/${photoId}`, {});
  }

  rejectPhoto(photoId: string) {
    return this.http.delete<void>(`${this.baseUrl}/admin/reject-photo/${photoId}`);
  }
}
