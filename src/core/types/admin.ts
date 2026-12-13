export type AppRole = 'Member' | 'Admin' | 'Moderator';

export interface AdminUser {
  id: string;
  email: string;
  roles: AppRole[];
}

export interface PendingApprovalPhoto {
  id: string;
  url: string;
  publicId: string;
  isApproved: boolean;
}
