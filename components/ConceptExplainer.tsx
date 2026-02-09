import React from 'react';
import { Sliders, AlertTriangle, CheckCircle2, ChevronRight, Calculator } from 'lucide-react';

interface ConceptExplainerProps {
  threshold: number;
  setThreshold: (val: number) => void;
}

export const ConceptExplainer: React.FC<ConceptExplainerProps> = ({ threshold, setThreshold }) => {
  const seedValue = 128;
  const minAccept = Math.max(0, seedValue - threshold);
  const maxAccept = Math.min(255, seedValue + threshold);

  // Helper to position elements on 0-255 scale
  const getPct = (val: number) => (val / 255) * 100;

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden mt-8">
      <div className="p-6 border-b border-gray-100 bg-gray-50/50 flex items-center gap-3">
        <div className="bg-indigo-100 p-2 rounded-lg text-indigo-600">
           <Sliders size={20} />
        </div>
        <h2 className="text-lg font-bold text-gray-900">What is the "Similarity Threshold"?</h2>
      </div>

      <div className="p-8 space-y-12">
        {/* Section 1: Visualizing Math */}
        <div className="space-y-6">
            <div className="flex items-center gap-2 text-indigo-600 font-semibold text-sm uppercase tracking-wide">
                <Calculator size={16} />
                <h3>Visualizing the Math</h3>
            </div>
            
            <p className="text-gray-600 text-sm leading-relaxed">
                Pixels are just numbers (0 = Black, 255 = White). The algorithm checks:
            </p>
            <div className="inline-block bg-indigo-50 px-4 py-2 rounded-lg font-mono text-indigo-900 text-sm border border-indigo-100">
                Is |Pixel Value - Seed Value| ≤ Threshold?
            </div>

            {/* Gradient Visualization */}
            <div className="relative pt-12 pb-4 px-2">
                <div className="flex justify-between text-xs text-gray-400 font-mono mb-2">
                    <span>0 (Dark)</span>
                    <span>255 (Light)</span>
                </div>
                
                {/* The Bar */}
                <div className="h-14 w-full rounded-xl shadow-inner relative overflow-hidden ring-1 ring-gray-200"
                     style={{ background: 'linear-gradient(to right, #1a1a1a, #ffffff)' }}>
                    
                    {/* Seed Marker */}
                    <div className="absolute top-0 bottom-0 w-0.5 bg-yellow-400 z-20 shadow-[0_0_10px_rgba(250,204,21,0.8)]"
                         style={{ left: `${getPct(seedValue)}%` }}>
                    </div>
                    
                    {/* Range Overlay */}
                    <div className="absolute top-0 bottom-0 bg-green-500/30 border-x-2 border-green-500 transition-all duration-300 ease-out z-10 flex items-center justify-center"
                         style={{ 
                             left: `${getPct(minAccept)}%`, 
                             width: `${getPct(maxAccept - minAccept)}%` 
                         }}>
                         <div className="absolute -top-8 bg-green-600 text-white text-[10px] font-bold px-3 py-1 rounded-full shadow-sm whitespace-nowrap transform -translate-y-1">
                            Accepted Range
                            <div className="absolute bottom-[-4px] left-1/2 -translate-x-1/2 w-0 h-0 border-l-[4px] border-l-transparent border-r-[4px] border-r-transparent border-t-[4px] border-t-green-600"></div>
                         </div>
                    </div>
                    
                    {/* Icons inside the bar for visualization */}
                    <div className="absolute inset-0 flex items-center justify-center opacity-40">
                         {Array.from({length: 11}).map((_, i) => {
                             const val = i * 25.5;
                             const inRange = val >= minAccept && val <= maxAccept;
                             if (Math.abs(val - seedValue) < 5) return <span key={i} className="text-yellow-300 mx-auto drop-shadow-md">★</span>;
                             return (
                                 <span key={i} className="mx-auto text-[10px]">
                                     {inRange ? '✓' : ''}
                                 </span>
                             )
                         })}
                    </div>
                </div>

                 {/* Ticks/Legend under bar */}
                 <div className="relative h-6 mt-2">
                     <div className="absolute transition-all duration-300 flex flex-col items-center" style={{ left: `${getPct(seedValue)}%`, transform: 'translateX(-50%)' }}>
                        <span className="text-xs font-bold text-gray-700">128</span>
                        <span className="text-[10px] text-gray-400 uppercase tracking-wider">Seed</span>
                     </div>
                 </div>

                 {/* Interactive Slider embedded in explanation */}
                 <div className="bg-gray-50 rounded-xl p-5 mt-6 border border-gray-100">
                    <div className="flex justify-between items-center mb-2">
                        <label className="text-sm font-bold text-gray-700">Adjust Threshold</label>
                        <span className="text-indigo-600 font-bold font-mono text-xl">{threshold}</span>
                    </div>
                    <div className="relative h-6 flex items-center">
                        <input 
                            type="range" 
                            min="0" 
                            max="100" 
                            value={threshold}
                            onChange={(e) => setThreshold(Number(e.target.value))}
                            className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-indigo-600 z-10"
                        />
                    </div>
                    <p className="text-xs text-gray-500 mt-2">
                        Seed Value is 128 (Middle Gray). Move the slider to see which shades of gray get accepted.
                    </p>
                 </div>
            </div>
        </div>

        {/* Section 2: Leakage */}
        <div className="space-y-6 pt-8 border-t border-gray-100">
            <div className="flex items-center gap-2 text-amber-600 font-semibold text-sm uppercase tracking-wide">
                <AlertTriangle size={16} />
                <h3>The "Leakage" Problem</h3>
            </div>
            
            <p className="text-gray-600 text-sm leading-relaxed max-w-3xl">
                This is the biggest challenge in segmentation. If the threshold is too high, the region "leaks" through weak boundaries and floods the whole image.
            </p>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                 <div className="space-y-4">
                     {/* Feedback Box */}
                     <div className={`p-4 rounded-xl border-l-4 shadow-sm ${
                         threshold < 10 ? 'bg-blue-50 border-blue-200 border-l-blue-500' :
                         threshold > 35 ? 'bg-red-50 border-red-200 border-l-red-500' :
                         'bg-green-50 border-green-200 border-l-green-500'
                     } transition-all duration-300`}>
                         <div className="flex items-start gap-3">
                            <div className={`mt-0.5 ${
                                threshold < 10 ? 'text-blue-600' :
                                threshold > 35 ? 'text-red-600' :
                                'text-green-600'
                            }`}>
                                {threshold < 10 ? <ChevronRight size={20} /> : threshold > 35 ? <AlertTriangle size={20} /> : <CheckCircle2 size={20} />}
                            </div>
                            <div>
                                <p className={`font-bold text-sm ${
                                     threshold < 10 ? 'text-blue-800' :
                                     threshold > 35 ? 'text-red-800' :
                                     'text-green-800'
                                }`}>
                                    {threshold < 10 ? 'Under-segmentation' : threshold > 35 ? 'Over-segmentation' : 'Perfect!'}
                                </p>
                                <p className={`text-xs mt-1 leading-normal ${
                                     threshold < 10 ? 'text-blue-700' :
                                     threshold > 35 ? 'text-red-700' :
                                     'text-green-700'
                                }`}>
                                     {threshold < 10 ? "Doesn't fill the whole object." : threshold > 35 ? "Breaks through weak edges and floods background." : "The object is isolated correctly."}
                                </p>
                            </div>
                         </div>
                     </div>
                 </div>

                 <div className="bg-gray-50 p-5 rounded-xl border border-gray-100 text-sm space-y-4">
                    <p className="font-bold text-gray-900">Try this:</p>
                    <ul className="space-y-3 text-gray-600">
                        <li className="flex gap-2.5 items-start">
                            <span className="font-mono text-[10px] bg-gray-200 px-1.5 py-0.5 rounded text-gray-700 font-bold mt-0.5">5-10</span>
                            <span className="text-xs">Low: Under-segmentation. Doesn't fill the whole object.</span>
                        </li>
                        <li className="flex gap-2.5 items-start">
                            <span className="font-mono text-[10px] bg-green-100 px-1.5 py-0.5 rounded text-green-700 font-bold mt-0.5">15-25</span>
                            <span className="text-xs">Medium: Perfect. Stops at the boundaries.</span>
                        </li>
                        <li className="flex gap-2.5 items-start">
                            <span className="font-mono text-[10px] bg-red-100 px-1.5 py-0.5 rounded text-red-700 font-bold mt-0.5">40+</span>
                            <span className="text-xs">High: Over-segmentation. Breaks through weak edges.</span>
                        </li>
                    </ul>
                 </div>
            </div>
        </div>
      </div>
    </div>
  );
};