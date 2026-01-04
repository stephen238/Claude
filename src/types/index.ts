// Extraordinary Brand Framework Types

export interface Pillar {
  id: string;
  name: string;
  dimensionId: string;
  description: string;
}

export interface Dimension {
  id: string;
  name: string;
  color: string;
}

export interface PillarScore {
  pillarId: string;
  score: number; // 0-5, increments of 0.1
  description: string; // Freeform field for response description
  associatedWords: string; // Freeform field for associated words
}

export interface DelegateResponse {
  id: string;
  delegateId: string;
  workshopId: string;
  pillarScores: PillarScore[];
  submittedAt: Date | null;
  completedPillars: string[]; // IDs of pillars that have been scored
}

export interface Delegate {
  id: string;
  name: string; // Anonymous display name like "Delegate 1"
  workshopId: string;
  joinedAt: Date;
}

export interface Workshop {
  id: string;
  name: string;
  clientName: string;
  createdAt: Date;
  inviteCode: string; // 6-character code for delegates to join
  currentPillarIndex: number; // Which pillar is currently being scored
  status: 'setup' | 'in_progress' | 'completed';
  delegates: Delegate[];
  responses: DelegateResponse[];
}

export interface PillarResults {
  pillarId: string;
  pillarName: string;
  dimensionName: string;
  minScore: number;
  maxScore: number;
  avgScore: number;
  allScores: number[];
  descriptions: string[];
  associatedWords: string[];
}

export interface WorkshopResults {
  workshopId: string;
  workshopName: string;
  clientName: string;
  totalDelegates: number;
  pillarResults: PillarResults[];
  completedAt: Date;
}
