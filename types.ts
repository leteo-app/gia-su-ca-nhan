
export enum Role {
  USER = 'user',
  MODEL = 'model',
}

export enum AppView {
  CHAT = 'chat',
  IMAGE = 'image',
  VOICE = 'voice',
}

export interface TextPart {
  text: string;
}

export interface ImagePart {
  inlineData: {
    data: string;
    mimeType: string;
  };
}

export type ContentPart = TextPart | ImagePart;

export interface Message {
  id?: string;
  role: Role;
  parts: ContentPart[];
  timestamp?: Date;
  groundingUrls?: { title: string; uri: string }[];
}

export interface GeneratedImage {
  id: string;
  url: string;
  prompt: string;
  timestamp: Date;
}
