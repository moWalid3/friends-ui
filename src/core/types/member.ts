export interface Member {
  id: string;
  name: string;
  imageUrl?: string;
  city: string;
  dateOfBirth: string;
  isLiked: boolean;
}

export interface MembersResponse {
  items: Member[];
  totalRecords: number;
}

export interface MembersQuery {
  search: string;
  filter: string;
  first: number;
  rows: number;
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

export interface MemberMessage {
  id: string;
  content: string;
  isMine: boolean;
  createdAt: string;
}
