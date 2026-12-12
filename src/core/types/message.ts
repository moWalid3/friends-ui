export interface ReadMessage {
  id: number;
  senderId: string;
  senderName: string;
  senderImageUrl: string | null;
  recipientId: string;
  recipientName: string;
  recipientImageUrl: string | null;
  content: string;
  messageSent: string;
  dateRead: string | null;
}

export interface ReadConversation {
  memberId: string;
  memberName: string;
  memberImageUrl: string | null;
  lastMessage: ReadMessage;
  unreadCount: number;
}

export interface MessagesReadResult {
  senderId: string;
  recipientId: string;
  dateRead: string;
  updatedCount: number;
}

export interface MessagePage {
  items: ReadMessage[];
  pageNumber: number;
  totalCount: number;
  totalPages: number;
}
