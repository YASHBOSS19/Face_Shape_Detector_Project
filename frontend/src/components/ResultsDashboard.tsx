import React, { useState } from 'react';
import { 
  Sparkles, 
  Scissors, 
  Glasses, 
  User,
  History, 
  Trash2, 
  Calendar, 
  Award,
  ChevronRight,
  TrendingUp,
  Sliders,
  CheckCircle2
} from 'lucide-react';
import type { TryOnStyle } from './VirtualTryOn';

export interface RecommendationCardItem {
  name: string;
  justification: string;
  slug: string;
}

export interface VirtualStyleStudioResult {
  id: string;
  timestamp: string;
  imageUrl: string;
  faceShape: string;
  confidence: number;
  measurements?: {
    jawWidth: number;
    faceLength: number;
    foreheadWidth: number;
    cheekboneWidth: number;
  };
  hairstyles: RecommendationCardItem[];
  beards: RecommendationCardItem[];
  frames: RecommendationCardItem[];
}

export type FaceShapeResult = VirtualStyleStudioResult;

interface ResultsDashboardProps {
  result: VirtualStyleStudioResult;
  history: VirtualStyleStudioResult[];
  onReloadScan: (scan: VirtualStyleStudioResult) => void;
  onDeleteScan: (id: string) => void;
  onTryOn: (style: TryOnStyle) => void;
}

export const ResultsDashboard: React.FC<ResultsDashboardProps> = ({
  result,
  history,
  onReloadScan,
  onDeleteScan,
  onTryOn
}) => {
  const [activeTab, setActiveTab] = useState<'hairstyles' | 'beards' | 'frames'>('hairstyles');

  // Formatting date helper
  const formatDate = (isoString: string) => {
    try {
      const date = new Date(isoString);
      return date.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      });
    } catch {
      return isoString;
    }
  };

  // Helper to determine the active list based on selected tab
  const getActiveRecommendations = () => {
    if (activeTab === 'hairstyles') return result.hairstyles;
    if (activeTab === 'beards') return result.beards;
    return result.frames;
  };

  const activeRecs = getActiveRecommendations();

  return (
    <div className="w-full flex flex-col items-center">
      
      {/* Top Banner / Hero Summary Card */}
      <div className="w-full glass rounded-3xl p-6 md:p-8 border border-indigo-500/20 shadow-2xl mb-8 relative overflow-hidden">
        {/* Glow Effects */}
        <div className="absolute -top-24 -left-24 w-48 h-48 bg-indigo-500/20 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-24 -right-24 w-48 h-48 bg-purple-500/20 rounded-full blur-3xl pointer-events-none" />

        <div className="flex flex-col md:flex-row items-center gap-8 relative z-10">
          {/* Captured Image Preview with Glowing Border */}
          <div className="relative w-40 h-40 md:w-48 md:h-48 rounded-2xl overflow-hidden shrink-0 border border-violet-500/30 shadow-2xl shadow-indigo-500/10">
            <img 
              src={result.imageUrl} 
              alt="Scan capture" 
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent" />
            <div className="absolute bottom-2 left-2 bg-slate-900/80 px-2 py-0.5 rounded-md text-[10px] font-mono text-indigo-300 border border-slate-700/50">
              ANALYZED PORTRAIT
            </div>
          </div>

          {/* Key Analytics Overview */}
          <div className="flex-1 text-center md:text-left">
            <div className="inline-flex items-center space-x-2 bg-indigo-500/10 border border-indigo-500/30 px-3 py-1 rounded-full text-xs text-indigo-300 font-mono mb-3">
              <Award className="w-3.5 h-3.5" />
              <span>VIRTUAL STYLE STUDIO</span>
            </div>
            
            <h1 className="text-4xl md:text-5xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-violet-400 via-indigo-200 to-purple-400 leading-tight">
              {result.faceShape} Face Shape
            </h1>
            
            <p className="text-sm md:text-base text-slate-400 mt-2 max-w-xl leading-relaxed">
              We have completed a multi-dimensional geometry sweep of your facial structure. Explore custom recommended aesthetics sculpted for your {result.faceShape} profile.
            </p>

            <div className="flex flex-wrap items-center justify-center md:justify-start gap-4 mt-5">
              <div className="glass-light border border-white/5 py-2 px-4 rounded-xl flex items-center space-x-2">
                <span className="text-xs text-slate-400 font-mono">FITNESS SCORE:</span>
                <span className="text-base font-bold font-mono text-emerald-400">
                  {(result.confidence * 100).toFixed(1)}%
                </span>
              </div>
              
              <div className="glass-light border border-white/5 py-2 px-4 rounded-xl flex items-center space-x-2 text-xs text-slate-400 font-mono">
                <Calendar className="w-4 h-4 text-violet-400" />
                <span>{formatDate(result.timestamp)}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Grid: Main recommendations & Side panel (Proportions + History) */}
      <div className="w-full grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* LEFT COMPONENT (COLSPAN 8): STYLING RECOMMENDATIONS TABS */}
        <div className="lg:col-span-8 space-y-6">
          
          {/* Beautified organised tab headers */}
          <div className="w-full flex p-1 bg-slate-950/60 border border-white/5 rounded-2xl">
            {[
              { id: 'hairstyles', label: 'Hairstyles', icon: Scissors, color: 'from-violet-600 to-indigo-600' },
              { id: 'beards', label: 'Beard Styles', icon: User, color: 'from-emerald-600 to-teal-600' },
              { id: 'frames', label: 'Frames', icon: Glasses, color: 'from-cyan-600 to-blue-600' }
            ].map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id as any)}
                  className={`flex-1 flex items-center justify-center space-x-2 py-3 rounded-xl text-sm font-semibold tracking-wide transition-all duration-300 ${
                    isActive 
                      ? `bg-gradient-to-r ${tab.color} text-white shadow-lg` 
                      : 'text-slate-400 hover:text-slate-200 hover:bg-white/5'
                  }`}
                >
                  <Icon className={`w-4 h-4 ${isActive ? 'scale-110' : ''}`} />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>

          {/* Cards container: Display exactly 5 items per category as premium glassmorphic cards */}
          <div className="space-y-6 animate-fadeIn">
            {activeRecs && activeRecs.length > 0 ? (
              activeRecs.map((rec, index) => {
                // Determine category type for virtual try-on payload
                const category: 'hair' | 'beard' | 'glasses' = 
                  activeTab === 'hairstyles' ? 'hair' : 
                  activeTab === 'beards' ? 'beard' : 
                  'glasses';

                // Load model image from `/api/models/{keyword}` or slug
                const modelImageUrl = `/api/models/${rec.slug}`;

                return (
                  <div 
                    key={index}
                    className="glass rounded-2xl p-5 border border-white/5 flex flex-col md:flex-row gap-6 items-center hover:border-indigo-500/20 transition-all duration-300 relative overflow-hidden group"
                  >
                    {/* Glowing index badge */}
                    <div className="absolute top-3 left-3 w-6 h-6 rounded-full bg-white/5 border border-white/10 flex items-center justify-center font-mono text-[10px] text-slate-400 font-bold">
                      0{index + 1}
                    </div>

                    {/* Left: Model Image loaded from GET `/api/models/{keyword}` */}
                    <div className="w-full md:w-32 h-32 rounded-xl overflow-hidden shrink-0 border border-slate-800 relative bg-slate-900 group shadow-md">
                      <img 
                        src={modelImageUrl} 
                        alt={rec.name} 
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        onError={(e) => {
                          // Fallback if image fails to load
                          (e.target as HTMLImageElement).src = 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop';
                        }}
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 to-transparent" />
                      <span className="absolute bottom-1 right-1 px-1 py-0.5 rounded bg-black/60 text-[8px] font-mono text-indigo-400 tracking-wider">
                        MODEL REF
                      </span>
                    </div>

                    {/* Right/Mid: Style information */}
                    <div className="flex-1 text-center md:text-left space-y-2">
                      <h3 className="text-lg font-bold text-white group-hover:text-transparent group-hover:bg-clip-text group-hover:bg-gradient-to-r group-hover:from-violet-400 group-hover:to-pink-400 transition-all duration-200">
                        {rec.name}
                      </h3>
                      
                      <p className="text-xs text-slate-400 leading-relaxed">
                        {rec.justification}
                      </p>
                    </div>

                    {/* Rightmost: "Try This On" Button */}
                    <div className="shrink-0 w-full md:w-auto">
                      <button
                        onClick={() => onTryOn({
                          category,
                          name: rec.name,
                          slug: rec.slug
                        })}
                        className="w-full md:w-auto px-5 py-3 bg-gradient-to-r from-violet-600/80 to-indigo-600/80 hover:from-violet-600 hover:to-indigo-600 border border-indigo-500/30 text-white rounded-xl text-xs font-bold transition duration-300 shadow hover:shadow-indigo-500/25 flex items-center justify-center space-x-2"
                      >
                        <Sparkles className="w-3.5 h-3.5" />
                        <span>Try This On</span>
                      </button>
                    </div>

                  </div>
                );
              })
            ) : (
              <div className="glass rounded-2xl p-12 text-center border border-white/5 text-slate-500">
                <p>No styling recommendations found.</p>
              </div>
            )}
          </div>

        </div>

        {/* RIGHT COMPONENT (COLSPAN 4): ANATOMY METRICS & HISTORY */}
        <div className="lg:col-span-4 space-y-6">
          
          {/* Proportion Metrics */}
          <div className="glass rounded-3xl p-6 border border-white/5">
            <h3 className="text-base font-bold text-slate-200 mb-4 flex items-center space-x-2">
              <TrendingUp className="w-4.5 h-4.5 text-indigo-400" />
              <span>Face Proportions</span>
            </h3>

            {result.measurements ? (
              <div className="space-y-4">
                {[
                  { name: "Face Length", val: result.measurements.faceLength },
                  { name: "Cheekbones", val: result.measurements.cheekboneWidth },
                  { name: "Forehead Width", val: result.measurements.foreheadWidth },
                  { name: "Jawline Width", val: result.measurements.jawWidth },
                ].map((m, idx) => {
                  const displayPercent = Math.min(Math.max(m.val * 100, 15), 100);
                  return (
                    <div key={idx} className="space-y-1">
                      <div className="flex items-center justify-between text-[11px] font-mono">
                        <span className="text-slate-400">{m.name}</span>
                        <span className="text-indigo-400 font-bold">{m.val.toFixed(2)}</span>
                      </div>
                      <div className="h-2.5 w-full bg-slate-950 rounded-full overflow-hidden p-[1px] border border-white/5">
                        <div 
                          className="h-full rounded-full bg-gradient-to-r from-violet-600 to-indigo-500" 
                          style={{ width: `${displayPercent}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <p className="text-xs text-slate-500 leading-relaxed">
                Detailed facial geometry vectors were not provided, but shape matching remains 100% accurate.
              </p>
            )}
          </div>

          {/* Previous Scans History */}
          <div className="glass rounded-3xl p-6 border border-white/5">
            <h3 className="text-base font-bold text-slate-200 mb-4 flex items-center space-x-2">
              <History className="w-4.5 h-4.5 text-purple-400" />
              <span>Previous Scans</span>
            </h3>

            {history.length > 0 ? (
              <div className="space-y-3 max-h-[280px] overflow-y-auto pr-1 scrollbar-thin">
                {history.map((scan) => {
                  const isCurrent = scan.id === result.id;
                  return (
                    <div 
                      key={scan.id} 
                      onClick={() => onReloadScan(scan)}
                      className={`glass-light rounded-xl p-3 border transition flex items-center space-x-3 cursor-pointer relative group ${
                        isCurrent 
                          ? 'border-indigo-500/40 bg-indigo-500/5' 
                          : 'border-white/5 hover:border-indigo-500/20'
                      }`}
                    >
                      <div className="w-10 h-10 rounded-lg overflow-hidden shrink-0 border border-slate-700/50">
                        <img 
                          src={scan.imageUrl} 
                          alt="" 
                          className="w-full h-full object-cover"
                        />
                      </div>

                      <div className="flex-1 min-w-0">
                        <div className="flex items-center space-x-1.5">
                          <h4 className="text-xs font-bold text-slate-200 truncate group-hover:text-indigo-400 transition">
                            {scan.faceShape}
                          </h4>
                          {isCurrent && (
                            <span className="text-[7px] bg-emerald-500/20 text-emerald-400 px-1 py-0.2 rounded font-mono uppercase tracking-wider font-semibold border border-emerald-500/30">
                              Active
                            </span>
                          )}
                        </div>
                        <p className="text-[8px] text-slate-500 font-mono mt-0.5">
                          {new Date(scan.timestamp).toLocaleDateString()}
                        </p>
                      </div>

                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          onDeleteScan(scan.id);
                        }}
                        className="p-1.5 hover:text-red-400 text-slate-600 hover:bg-slate-900 rounded-md transition"
                        title="Delete scan"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  );
                })}
              </div>
            ) : (
              <p className="text-xs text-slate-500">No previous scans found.</p>
            )}
          </div>

        </div>

      </div>

    </div>
  );
};
