export type Category = 'FOOD' | 'BOOKS' | 'STATIONERY' | 'EVENT' | 'OTHER';

export type Status = 'AVAILABLE' | 'CLAIMED' | 'PICKED_UP';

export type CampusZone = 'NORTH_QUAD' | 'SOUTH_CAMPUS' | 'STUDENT_UNION' | 'SCIENCE_HUB';

export interface Resource {
  id: string;
  title: string;
  description: string;
  category: Category;
  quantity: number;
  unit: string;
  zone: CampusZone;
  roomDetails: string;
  radarCoords: { x: number; y: number }; // Percentage offsets (0 - 100) for radar visualization
  imageUrl: string;
  postedAt: number;   // Epoch timestamp in milliseconds
  expiresAt: number;  // Epoch timestamp in milliseconds
  status: Status;
  tags: string[];
  donorName: string;
  claimedBy?: string;
  claimedAt?: number;
}

export interface SmartMatchResult {
  resource: Resource;
  score: number; // 0 to 100
  matchedKeywords: string[];
}

export interface ImpactStats {
  rescuedCount: number;
  activeCount: number;
  wastePreventedKg: number;
}
