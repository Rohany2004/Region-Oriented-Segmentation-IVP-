import React, { useState, useMemo } from 'react';
import { GridState, AlgorithmState } from '../types';
import { Star, X } from 'lucide-react';

interface GameCanvasProps {
  grid: GridState;
  algoState: AlgorithmState;
  onPixelClick: (index: number) => void;
}

export const GameCanvas: React.FC<GameCanvasProps> = ({
  grid,
  algoState,
  onPixelClick
}) => {
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);

  const currentRegion = new Set(algoState.steps[algoState.currentStepIndex]?.visitedIndices || []);
  const currentCandidates = new Set(algoState.steps[algoState.currentStepIndex]?.currentCandidates || []);
  const seedSet = new Set(algoState.seedIndices);
  
  // Accumulate all rejected indices up to the current step for persistent visualization
  const accumulatedRejects = useMemo(() => {
    const rejects = new Set<number>();
    // If not active, show nothing or all depending on state, but here we follow step index
    if (algoState.steps.length > 0) {
        for (let i = 0; i <= algoState.currentStepIndex; i++) {
            const step = algoState.steps[i];
            if (step && step.rejectedIndices) {
                step.rejectedIndices.forEach(idx => rejects.add(idx));
            }
        }
    }
    return rejects;
  }, [algoState.steps, algoState.currentStepIndex]);

  const getCellContent = (index: number, intensity: number) => {
    const isSeed = seedSet.has(index);
    const isInRegion = currentRegion.has(index);
    const isRejected = accumulatedRejects.has(index);
    const isCandidate = currentCandidates.has(index);

    let baseClasses = "w-full h-full rounded-[3px] flex items-center justify-center transition-all duration-200 shadow-sm";
    let style: React.CSSProperties = {};
    let content = null;

    if (isSeed) {
      // Blue Star for Seed
      baseClasses += " bg-blue-500 text-white z-20 scale-110 ring-2 ring-blue-300 ring-offset-1";
      content = <Star size={12} fill="currentColor" className="drop-shadow-sm" />;
    } else if (isCandidate) {
        // Checking candidate - Priority over region to show animation
        baseClasses += ` bg-indigo-50 ring-2 ring-indigo-400 z-20 scale-105`;
        style = { backgroundColor: `rgb(${intensity}, ${intensity}, ${intensity})` };
    } else if (isInRegion) {
      // Light Green for Region
      baseClasses += " bg-emerald-300 border border-emerald-400";
    } else if (isRejected) {
      // Subtle Rejected Style: Original intensity with red tint/border/X
      baseClasses += " ring-1 ring-red-300/60 z-10";
      style = { backgroundColor: `rgb(${intensity}, ${intensity}, ${intensity})` };
      content = (
        <>
            <div className="absolute inset-0 bg-red-500/5 rounded-[3px]" />
            <X size={10} className="text-red-500/60" strokeWidth={2.5} />
        </>
      );
    } else {
      // Default Grayscale Image
      style = { backgroundColor: `rgb(${intensity}, ${intensity}, ${intensity})` };
      baseClasses += " hover:opacity-90 hover:scale-105 hover:z-10 hover:ring-2 hover:ring-gray-300";
    }

    return (
        <div className={baseClasses} style={style}>
            {content}
        </div>
    );
  };

  return (
    <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 select-none flex flex-col items-center justify-center">
        {/* Simplified Header */}
        <div className="w-full max-w-[500px] flex justify-between items-center mb-4 opacity-50 text-[10px] uppercase font-bold tracking-wider text-gray-400">
            <span>20x20 Grid</span>
            <span>{algoState.isComplete ? 'Complete' : algoState.isActive ? 'Processing...' : 'Ready'}</span>
        </div>

        <div 
            className="grid gap-1 mx-auto"
            style={{
                gridTemplateColumns: `repeat(${grid.width}, minmax(0, 1fr))`,
                width: '100%',
                maxWidth: '500px',
                aspectRatio: '1/1'
            }}
            onMouseLeave={() => setHoveredIndex(null)}
        >
            {grid.data.map((intensity, index) => (
                <div
                    key={index}
                    onMouseEnter={() => setHoveredIndex(index)}
                    onClick={() => onPixelClick(index)} // Always allow clicking to add more seeds
                    className="relative cursor-pointer aspect-square"
                >
                    {getCellContent(index, intensity)}
                </div>
            ))}
        </div>
        
        {/* HUD Tooltip - Keeping it minimal */}
        {hoveredIndex !== null && (
            <div className="absolute bottom-4 left-6 pointer-events-none z-50">
                <div className="bg-gray-900/95 backdrop-blur-sm text-white px-3 py-2 rounded-lg shadow-xl border border-white/10 text-xs font-mono">
                    Val: {grid.data[hoveredIndex]} <span className="text-gray-500">|</span> ({hoveredIndex % 20}, {Math.floor(hoveredIndex / 20)})
                </div>
            </div>
        )}
    </div>
  );
};