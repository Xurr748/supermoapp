export interface SpinRecord {
  id: string;
  result: string[];
  winAmount: number;
  timestamp: string;
  location?: {
    latitude: number;
    longitude: number;
  } | null;
}