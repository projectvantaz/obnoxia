export interface Paste {
  id: string;
  token: string;       // edit token; view URL does not carry it
  title: string;
  content: string;
  createdAt: number;
  updatedAt: number;
}

export interface PasteIndexEntry {
  id: string;
  token: string;
  title: string;
  updatedAt: number;
}