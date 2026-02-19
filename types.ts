
export interface DailyQuote {
  text: string;
  date: string;
}

export interface ChatMessage {
  role: 'user' | 'model';
  text: string;
}

export interface Book {
  title: string;
  publisher: string;
  note?: string;
  coverUrl?: string; // Base64 or URL
}

export interface Translation {
  year: string;
  publisher: string;
  title: string;
  author: string;
  coverUrl?: string;
}

export interface WorkUpdate {
  id: string;
  date: string;
  title: string;
  description: string;
}

export interface SiteAssets {
  profileImage?: string;
  bookCovers: Record<string, string>; // title -> base64/url
  purchaseLinks: Record<string, string>; // title -> url
  socialLinks: {
    instagram: string;
    facebook: string;
    linkedin: string;
  };
  workUpdates: WorkUpdate[];
  ongoingVerses?: string; // Small poetic fragments from the workshop
}
