import React from 'react';
import { AnimationSpeed, AlgorithmState, GridState, ConnectivityType } from '../types';
import { Flag, Activity, Settings, Zap, Grid3x3, Plus } from 'lucide-react';

interface ParametersPanelProps {
  threshold: number;
  setThreshold: (v: number) => void;
  speed: AnimationSpeed;
  setSpeed: (s: AnimationSpeed) => void;
  connectivity: ConnectivityType;
  setConnectivity: (c: ConnectivityType) => void;
  reset: () => void;
  algoState: AlgorithmState;
  grid: GridState;
}

export const ParametersPanel: React.FC<ParametersPanelProps> = ({
  threshold,
  setThreshold,
  speed,
  setSpeed,
  connectivity,
  setConnectivity,
  reset,
  algoState,
  grid
}) => {
  return (
    <div className="flex flex-col gap-6">
      
      {/* Status Card */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
        <div className="space-y-6">
            {/* Step 1: Selected Seed */}
            <div className={`flex items-start gap-4 transition-opacity ${algoState.seedIndices.length === 0 ? 'opacity-50' : 'opacity-100'}`}>
                <div className="w-10 h-10 rounded-full bg-blue-50 flex items-center justify-center flex-shrink-0">
                    <Flag className="text-blue-500" size={20} fill="currentColor" />
                </div>
                <div className="pt-1">
                    <h3 className="font-bold text-gray-900 text-sm">1. Selected Seeds</h3>
                    <div className="text-xs text-gray-500 font-medium mt-0.5">
                        {algoState.seedIndices.length === 0 ? (
                            'None selected'
                        ) : (
                            <div className="flex flex-wrap gap-1 mt-1">
                                {algoState.seedIndices.map((idx, i) => (
                                    <span key={i} className="inline-block bg-blue-100 text-blue-700 px-1.5 py-0.5 rounded text-[10px] font-mono">
                                        #{idx} (Val:{grid.data[idx]})
                                    </span>
                                ))}
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {/* Step 2: Checking Neighbors */}
            <div className={`flex items-start gap-4 transition-opacity ${!algoState.isActive && !algoState.isComplete ? 'opacity-50' : 'opacity-100'}`}>
                <div className="w-10 h-10 rounded-full bg-amber-50 flex items-center justify-center flex-shrink-0">
                    <Activity className="text-amber-500" size={20} />
                </div>
                <div className="pt-1 w-full">
                    <h3 className="font-bold text-gray-900 text-sm">2. Checking Neighbors</h3>
                    
                    {/* Progress Bar Visual for checking */}
                    <div className="w-full h-1.5 bg-gray-100 rounded-full mt-2 overflow-hidden">
                        <div 
                            className={`h-full bg-amber-400 transition-all duration-300 ${algoState.isActive ? 'w-2/3 animate-pulse' : algoState.isComplete ? 'w-full bg-green-400' : 'w-0'}`}
                        />
                    </div>
                    
                    {/* Connectivity Indicator in Status */}
                     <div className="text-xs text-gray-400 mt-2 flex items-center gap-1">
                        Using <span className="font-semibold text-gray-600">{connectivity}</span> connectivity logic.
                    </div>
                </div>
            </div>

            {/* Status Box */}
            <div className="mt-2">
                <div className={`
                    w-full py-4 px-4 rounded-xl text-center border transition-colors duration-500
                    ${algoState.isComplete 
                        ? 'bg-gray-50 border-gray-100' 
                        : algoState.isActive 
                            ? 'bg-blue-50 border-blue-100'
                            : 'bg-gray-50 border-gray-100 text-gray-400'}
                `}>
                    {algoState.isComplete ? (
                        <span className="text-gray-600 font-medium">Region growing complete.</span>
                    ) : algoState.isActive ? (
                        <div className="flex items-center justify-center gap-2 text-blue-600 font-medium">
                            <span className="w-2 h-2 bg-blue-600 rounded-full animate-bounce" />
                            <span>Growing from {algoState.seedIndices.length} seeds...</span>
                        </div>
                    ) : (
                        <span>Click pixels to add seeds...</span>
                    )}
                </div>
            </div>
        </div>
      </div>

      {/* Parameters Card */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
        <div className="flex items-center gap-2 mb-6 text-gray-900">
            <Settings size={20} className="text-gray-700" />
            <h3 className="font-bold">Parameters</h3>
        </div>

        {/* Threshold Slider */}
        <div className="mb-6">
            <div className="flex justify-between items-center mb-4">
                <label className="text-sm font-bold text-gray-800">Similarity Threshold</label>
                <div className="bg-indigo-50 text-indigo-600 text-sm font-bold px-3 py-1 rounded-md min-w-[2rem] text-center">
                    {threshold}
                </div>
            </div>
            
            <div className="relative h-6 flex items-center">
                <input
                    type="range"
                    min="0"
                    max="100"
                    value={threshold}
                    onChange={(e) => setThreshold(Number(e.target.value))}
                    className="w-full h-1.5 bg-indigo-100 rounded-lg appearance-none cursor-pointer accent-indigo-600 hover:accent-indigo-500 z-10 relative"
                />
            </div>
            <div className="mt-2 text-xs text-gray-500">
                 Lower = Stricter matching, Higher = Looser matching
            </div>
        </div>
        
        {/* Connectivity Toggle */}
        <div className="mb-6">
            <label className="text-sm font-bold text-gray-800 mb-3 block">Pixel Connectivity</label>
            <div className="grid grid-cols-2 gap-2">
                <button
                    onClick={() => setConnectivity('4-way')}
                    className={`
                        flex items-center justify-center gap-2 py-2 px-3 rounded-lg text-xs font-semibold transition-all duration-200 border
                        ${connectivity === '4-way'
                            ? 'bg-indigo-50 text-indigo-700 border-indigo-200 shadow-sm' 
                            : 'bg-white text-gray-600 border-gray-200 hover:bg-gray-50'}
                    `}
                >
                    <Plus size={16} />
                    4-Way
                </button>
                <button
                    onClick={() => setConnectivity('8-way')}
                    className={`
                        flex items-center justify-center gap-2 py-2 px-3 rounded-lg text-xs font-semibold transition-all duration-200 border
                        ${connectivity === '8-way'
                            ? 'bg-indigo-50 text-indigo-700 border-indigo-200 shadow-sm' 
                            : 'bg-white text-gray-600 border-gray-200 hover:bg-gray-50'}
                    `}
                >
                    <Grid3x3 size={16} />
                    8-Way
                </button>
            </div>
            <p className="text-[10px] text-gray-400 mt-2">
                4-Way checks Up/Down/Left/Right. 8-Way includes Diagonals.
            </p>
        </div>

        {/* Animation Speed */}
        <div>
            <div className="flex justify-between items-center mb-3">
                <label className="text-sm font-bold text-gray-800">Animation Speed</label>
            </div>
            <div className="flex p-1 bg-gray-100 rounded-lg">
                {(['Slow', 'Normal', 'Instant'] as AnimationSpeed[]).map((s) => (
                    <button
                        key={s}
                        onClick={() => setSpeed(s)}
                        className={`
                            flex-1 py-2 px-3 rounded-md text-xs font-semibold transition-all duration-200
                            ${speed === s 
                                ? 'bg-white text-gray-900 shadow-sm ring-1 ring-black/5' 
                                : 'text-gray-500 hover:text-gray-700'}
                        `}
                    >
                        {s}
                    </button>
                ))}
            </div>
        </div>
        
        {/* Reset Button */}
        <button 
            onClick={reset}
            className="w-full mt-8 py-2.5 text-xs font-semibold text-gray-500 hover:text-gray-900 border border-transparent hover:border-gray-200 rounded-lg transition-all"
        >
            Reset Visualization (Clear Seeds)
        </button>
      </div>
    </div>
  );
};