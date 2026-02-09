import React from 'react';
import { ToolState, LevelData } from '../types';
import { RefreshCw, Play, Info } from 'lucide-react';

interface ControlsProps {
  threshold: number;
  setThreshold: (v: number) => void;
  toolState: ToolState;
  setToolState: (s: ToolState) => void;
  reset: () => void;
  stats: any;
  level: LevelData;
  onAskAI: () => void;
  loadingAI: boolean;
}

export const Controls: React.FC<ControlsProps> = ({
  threshold,
  setThreshold,
  toolState,
  setToolState,
  reset,
  stats,
  level,
  onAskAI,
  loadingAI
}) => {
  return (
    <div className="bg-gray-800 p-6 rounded-xl border border-gray-700 shadow-lg flex flex-col gap-6 h-full">
      
      {/* Header */}
      <div>
        <h2 className="text-xl font-bold text-neon-blue mb-1">Control Panel</h2>
        <p className="text-xs text-gray-400">Region Aggregation Parameters</p>
      </div>

      {/* Threshold Slider */}
      <div className="space-y-2">
        <div className="flex justify-between items-center">
          <label className="text-sm font-medium text-gray-300">Similarity Threshold</label>
          <span className="text-neon-pink font-mono font-bold">{threshold}</span>
        </div>
        <input
          type="range"
          min="0"
          max="100"
          value={threshold}
          onChange={(e) => setThreshold(Number(e.target.value))}
          className="w-full h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer accent-neon-pink"
          disabled={toolState === ToolState.GROWING}
        />
        <p className="text-xs text-gray-500">Lower = Stricter, Higher = More Tolerant</p>
      </div>

      {/* Actions */}
      <div className="grid grid-cols-2 gap-3">
        <button
          onClick={() => setToolState(ToolState.GROWING)}
          disabled={toolState !== ToolState.PLACING_SEED && toolState !== ToolState.COMPLETED}
          className={`flex items-center justify-center gap-2 px-4 py-3 rounded-lg font-bold transition-all
            ${toolState === ToolState.GROWING 
              ? 'bg-yellow-600 cursor-wait' 
              : 'bg-neon-green text-gray-900 hover:bg-emerald-400 hover:scale-105 shadow-[0_0_15px_rgba(0,255,159,0.3)]'
            }`}
        >
          <Play size={18} />
          {toolState === ToolState.GROWING ? 'Growing...' : 'Run Aggregation'}
        </button>

        <button
          onClick={reset}
          className="flex items-center justify-center gap-2 px-4 py-3 rounded-lg bg-gray-700 hover:bg-gray-600 transition-colors font-semibold border border-gray-600"
        >
          <RefreshCw size={18} />
          Reset
        </button>
      </div>

      {/* Stats Box */}
      <div className="bg-gray-900/50 p-4 rounded-lg border border-gray-700/50">
        <h3 className="text-sm font-semibold text-gray-400 mb-2 uppercase tracking-wider">Segmentation Metrics</h3>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <div className="text-xs text-gray-500">Pixels</div>
            <div className="text-lg font-mono text-white">{stats.pixelsSelected.toLocaleString()}</div>
          </div>
          <div>
            <div className="text-xs text-gray-500">Coverage</div>
            <div className="text-lg font-mono text-white">{stats.coverage.toFixed(1)}%</div>
          </div>
        </div>
      </div>

      {/* AI Tutor Button */}
      <div className="mt-auto">
        <button
          onClick={onAskAI}
          disabled={loadingAI}
          className="w-full group relative overflow-hidden bg-indigo-600 hover:bg-indigo-500 p-4 rounded-lg transition-all border border-indigo-400/30"
        >
          <div className="absolute inset-0 bg-gradient-to-r from-purple-500/20 to-blue-500/20 group-hover:opacity-100 opacity-0 transition-opacity"></div>
          <div className="relative flex items-center justify-center gap-2">
            <Info size={20} className="text-white" />
            <span className="font-bold text-white">Ask AI Professor</span>
          </div>
          <p className="relative text-xs text-indigo-200 mt-1 text-center">Get feedback on your current segmentation</p>
        </button>
      </div>
    </div>
  );
};