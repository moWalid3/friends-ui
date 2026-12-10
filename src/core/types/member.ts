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
  age: number;

  city: string;
  country: string;

  photoUrl: string;

  isOnline: boolean;
  isLiked: boolean;

  description: string;

  memberSince: string;
  lastActive: string;

  interests: string[];

  photos: MemberPhoto[];
}

export interface MemberPhoto {
  id: string;
  url: string;
  caption?: string;
}

// export interface MemberMessage {
//   id: string;
//   content: string;
//   isMine: boolean;
//   createdAt: string;
// }
