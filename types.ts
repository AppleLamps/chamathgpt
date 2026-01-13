export interface Message {
  id: string;
  role: 'user' | 'model';
  content: string;
  timestamp: number;
  isError?: boolean;
}

export enum GeminiModel {
  FLASH = 'gemini-3-flash-preview',
  PRO = 'gemini-3-pro-preview',
}

export interface TweetData {
  id: string;
  text: string;
  date: string;
  type: string; // 'Tweet' or 'Reply'
}

export interface ChatState {
  messages: Message[];
  isLoading: boolean;
  selectedModel: GeminiModel;
  knowledgeBase: TweetData[];
  isKnowledgeLoading: boolean;
}
