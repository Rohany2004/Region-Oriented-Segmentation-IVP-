import React, { useState, useEffect, useRef } from 'react';
import { GameCanvas } from './components/GameCanvas';
import { ParametersPanel } from './components/ParametersPanel';
import { ConceptExplainer } from './components/ConceptExplainer';
import { GridType, AnimationSpeed, GridState, AlgorithmState, ConnectivityType } from './types';
import { generateGrid, calculateRegionSteps } from './utils/algorithms';
import { LayoutGrid, Layers, ScanLine } from 'lucide-react';

export default function App() {
  const [gridType, setGridType] = useState<GridType>('Shapes');
  const [gridData, setGridData] = useState<GridState>(generateGrid('Shapes'));
  const [threshold, setThreshold] = useState<number>(15);
  const [speed, setSpeed] = useState<AnimationSpeed>('Normal');
  const [connectivity, setConnectivity] = useState<ConnectivityType>('4-way');
  
  const [algoState, setAlgoState] = useState<AlgorithmState>({
    isActive: false,
    isComplete: false,
    seedIndices: [],
    steps: [],
    currentStepIndex: 0
  });

  // Animation Loop
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    setGridData(generateGrid(gridType));
    handleReset();
  }, [gridType]);

  const handleReset = () => {
    if (timerRef.current) clearInterval(timerRef.current);
    setAlgoState({
        isActive: false,
        isComplete: false,
        seedIndices: [],
        steps: [],
        currentStepIndex: 0
    });
  };

  const addSeedAndRun = (newSeedIndex: number) => {
      // Prevent adding the same seed twice
      if (algoState.seedIndices.includes(newSeedIndex)) return;

      const newSeeds = [...algoState.seedIndices, newSeedIndex];
      runAlgorithm(newSeeds);
  };

  const runAlgorithm = (seeds: number[]) => {
      // Clean up previous run
      if (timerRef.current) clearInterval(timerRef.current);

      const steps = calculateRegionSteps(gridData, seeds, threshold, connectivity);

      setAlgoState({
          isActive: true,
          isComplete: false,
          seedIndices: seeds,
          steps: steps,
          currentStepIndex: 0
      });

      if (speed === 'Instant') {
          setAlgoState(prev => ({ ...prev, currentStepIndex: steps.length - 1, isComplete: true }));
      } else {
          const interval = speed === 'Slow' ? 200 : 50;
          let step = 0;
          timerRef.current = window.setInterval(() => {
              step++;
              if (step >= steps.length) {
                  if (timerRef.current) clearInterval(timerRef.current);
                  setAlgoState(prev => ({ ...prev, isComplete: true, currentStepIndex: steps.length - 1 }));
              } else {
                  setAlgoState(prev => ({ ...prev, currentStepIndex: step }));
              }
          }, interval);
      }
  };

  // Re-run if threshold or connectivity changes and we have seeds
  useEffect(() => {
    if (algoState.seedIndices.length > 0) {
      runAlgorithm(algoState.seedIndices);
    }
  }, [threshold, connectivity]);

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      {/* Navbar */}
      <nav className="bg-white border-b border-gray-200">
        <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="bg-indigo-600 p-1.5 rounded-lg">
                <LayoutGrid className="text-white" size={20} />
            </div>
            <span className="text-xl font-bold text-gray-900 tracking-tight">RegionGrow<span className="text-indigo-600">Viz</span></span>
          </div>
          <div className="flex gap-6 text-sm font-medium text-gray-500">
            <button className="hover:text-indigo-600 transition-colors">Interactive Demo</button>
            <button className="hover:text-indigo-600 transition-colors">How It Works</button>
          </div>
        </div>
      </nav>

      <main className="flex-grow py-8">
        <div className="max-w-6xl mx-auto px-6">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start mb-12">
                
                {/* Left: Visualization */}
                <div className="lg:col-span-7 space-y-4">
                     {/* Data Source Tabs */}
                     <div className="inline-flex bg-white p-1 rounded-lg border border-gray-200 shadow-sm mb-2">
                        {[
                            { id: 'Shapes', icon: LayoutGrid },
                            { id: 'Gradient', icon: Layers },
                            { id: 'Scan', icon: ScanLine }
                        ].map((t) => (
                            <button
                                key={t.id}
                                onClick={() => setGridType(t.id as GridType)}
                                className={`flex items-center gap-2 px-4 py-2 rounded-md text-sm font-medium transition-all ${gridType === t.id ? 'bg-gray-100 text-gray-900' : 'text-gray-500 hover:text-gray-700 hover:bg-gray-50'}`}
                            >
                                <t.icon size={16} />
                                {t.id}
                            </button>
                        ))}
                    </div>

                    <GameCanvas 
                        grid={gridData}
                        algoState={algoState}
                        onPixelClick={addSeedAndRun}
                    />
                </div>

                {/* Right: Controls */}
                <div className="lg:col-span-5">
                    <ParametersPanel 
                        threshold={threshold}
                        setThreshold={setThreshold}
                        speed={speed}
                        setSpeed={setSpeed}
                        connectivity={connectivity}
                        setConnectivity={setConnectivity}
                        reset={handleReset}
                        algoState={algoState}
                        grid={gridData}
                    />
                </div>
            </div>

            {/* Educational Section - Full Width */}
            <ConceptExplainer threshold={threshold} setThreshold={setThreshold} />
        </div>
      </main>
    </div>
  );
}