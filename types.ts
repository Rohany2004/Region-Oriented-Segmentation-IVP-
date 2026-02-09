export interface Point {
  x: number;
  y: number;
}

export type GridType = 'Shapes' | 'Gradient' | 'Scan';
export type AnimationSpeed = 'Slow' | 'Normal' | 'Instant';
export type ConnectivityType = '4-way' | '8-way';

export interface GridState {
  width: number;
  height: number;
  data: number[]; // 1D array of grayscale values 0-255
}

export interface SimulationStep {
  visitedIndices: number[]; // All pixels currently in the region
  currentCandidates: number[]; // Pixels being checked in this step
  rejectedIndices: number[]; // Pixels checked but rejected (optional, for visual feedback)
}

export interface AlgorithmState {
  isActive: boolean;
  isComplete: boolean;
  seedIndices: number[]; // Array of selected seed indices
  steps: SimulationStep[];
  currentStepIndex: number;
}

export enum ToolState {
  PLACING_SEED = 'PLACING_SEED',
  GROWING = 'GROWING',
  COMPLETED = 'COMPLETED'
}

export interface LevelData {
  targetDescription: string;
  bestThresholdHint: number;
}

export interface SegmentationStats {
  pixelsSelected: number;
  coverage: number;
}

export interface GeminiResponse {
  message: string;
  type: 'info' | 'warning' | 'error';
}