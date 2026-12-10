import { Gender } from './auth';

export interface Member {
  id: string;
  name: string;
  imageUrl?: string;
  city: string;
  dateOfBirth: string;
  isLiked: boolean;
}

export interface MembersQuery {
  pageSize: number;
  pageNumber: number;
  gender?: Gender;
  minAge: number;
  maxAge: number;
  sortBy?: MemberSortBy;
  sortDirection: SortDirection;
  search?: string;
}

export enum MemberSortBy {
  Created,
  LastActive,
}

export enum SortDirection {
  Asc,
  Desc,
}

export interface MemberDetails {
  id: string;
  name: string;
  city: string;
  country: string;
  imageUrl?: string;
  description?: string;
  dateOfBirth: string;
  gender: Gender;
  created: string;
  lastActive: string;
  isLiked: boolean;
}

// export interface MemberPhoto {
//   id: string;
//   url: string;
//   caption?: string;
// }

// export interface MemberMessage {
//   id: string;
//   content: string;
//   isMine: boolean;
//   createdAt: string;
// }
