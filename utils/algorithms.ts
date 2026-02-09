import { GridState, Point, SimulationStep, ConnectivityType } from '../types';

export const GRID_SIZE = 20;

export const getIndex = (x: number, y: number) => y * GRID_SIZE + x;
export const getCoord = (index: number) => ({ x: index % GRID_SIZE, y: Math.floor(index / GRID_SIZE) });

/**
 * Generates 20x20 grayscale grid data
 */
export const generateGrid = (type: string): GridState => {
  const data = new Array(GRID_SIZE * GRID_SIZE).fill(240); // Default light gray background

  if (type === 'Shapes') {
    // Two distinct shapes
    // Shape 1: Dark Square (Top Left)
    for (let y = 4; y < 12; y++) {
      for (let x = 4; x < 10; x++) {
        data[getIndex(x, y)] = 50; // Dark gray
      }
    }
    // Shape 2: Lighter Square (Bottom Right)
    for (let y = 12; y < 18; y++) {
      for (let x = 12; x < 18; x++) {
        data[getIndex(x, y)] = 100; // Medium gray
      }
    }
  } else if (type === 'Gradient') {
    // Top-left to bottom-right gradient
    for (let y = 0; y < GRID_SIZE; y++) {
      for (let x = 0; x < GRID_SIZE; x++) {
        // Value ranges from 50 to 200
        const val = 50 + ((x + y) / (GRID_SIZE * 2)) * 150;
        data[getIndex(x, y)] = Math.floor(val);
      }
    }
  } else if (type === 'Scan') {
    // Imitate an MRI slice (noisy blob)
    const cx = 10, cy = 10;
    for (let y = 0; y < GRID_SIZE; y++) {
      for (let x = 0; x < GRID_SIZE; x++) {
        const dist = Math.sqrt((x - cx) ** 2 + (y - cy) ** 2);
        if (dist < 8) {
          // Noisy organic shape
          const noise = (Math.random() - 0.5) * 40;
          data[getIndex(x, y)] = Math.max(0, Math.min(255, 60 + noise));
        } else {
          data[getIndex(x, y)] = 220 + (Math.random() * 20); // Noisy background
        }
      }
    }
  }

  return { width: GRID_SIZE, height: GRID_SIZE, data };
};

/**
 * Pre-calculates the BFS steps for animation supporting multiple seeds.
 * Each seed propagates its own reference intensity.
 */
export const calculateRegionSteps = (
  grid: GridState,
  seedIndices: number[],
  threshold: number,
  connectivity: ConnectivityType
): SimulationStep[] => {
  const steps: SimulationStep[] = [];
  const { width, height, data } = grid;
  
  // Queue stores index AND the reference intensity of the seed that spawned this path
  // This allows growing multiple regions with different intensities simultaneously
  const queue: { index: number; refIntensity: number }[] = [];
  const visited = new Set<number>();
  const region = new Set<number>();
  
  // Initialize with all seeds
  seedIndices.forEach(idx => {
      queue.push({ index: idx, refIntensity: data[idx] });
      visited.add(idx);
      region.add(idx);
  });

  // Initial step
  steps.push({
    visitedIndices: Array.from(region),
    currentCandidates: seedIndices,
    rejectedIndices: []
  });

  while (queue.length > 0) {
    const currentBatchSize = queue.length; // Process level by level
    const newCandidates: number[] = [];
    const newRejects: number[] = [];

    // Process one item from the queue (standard BFS)
    const current = queue.shift()!;
    const { x: cx, y: cy } = getCoord(current.index);

    const neighbors = [
      { x: cx + 1, y: cy },
      { x: cx - 1, y: cy },
      { x: cx, y: cy + 1 },
      { x: cx, y: cy - 1 },
    ];

    if (connectivity === '8-way') {
      neighbors.push(
        { x: cx + 1, y: cy + 1 },
        { x: cx - 1, y: cy - 1 },
        { x: cx + 1, y: cy - 1 },
        { x: cx - 1, y: cy + 1 }
      );
    }

    for (const n of neighbors) {
      if (n.x >= 0 && n.x < width && n.y >= 0 && n.y < height) {
        const nIdx = getIndex(n.x, n.y);
        
        if (!visited.has(nIdx)) {
          visited.add(nIdx);
          const nIntensity = data[nIdx];
          
          // Check against the reference intensity of the seed that originated this path
          if (Math.abs(nIntensity - current.refIntensity) <= threshold) {
            region.add(nIdx);
            queue.push({ index: nIdx, refIntensity: current.refIntensity });
            newCandidates.push(nIdx);
          } else {
            newRejects.push(nIdx);
          }
        }
      }
    }

    if (newCandidates.length > 0 || newRejects.length > 0) {
      steps.push({
        visitedIndices: Array.from(region),
        currentCandidates: newCandidates,
        rejectedIndices: newRejects
      });
    }
  }

  return steps;
};