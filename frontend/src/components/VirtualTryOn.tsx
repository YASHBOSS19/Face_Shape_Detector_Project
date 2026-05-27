import React, { useState, useRef, useEffect } from 'react';
import { 
  X, 
  RotateCcw, 
  Sliders, 
  Sparkles, 
  Info,
  Maximize2,
  Minimize2,
  Scissors,
  Glasses,
  User,
  Layers
} from 'lucide-react';

// Interfaces for component props
export interface TryOnStyle {
  category: 'hair' | 'beard' | 'glasses';
  name: string;
  slug: string;
}

interface VirtualTryOnProps {
  imageUrl: string;
  initialStyle?: TryOnStyle;
  onClose: () => void;
}

interface NodePosition {
  x: number;
  y: number;
}

interface NodesState {
  forehead: NodePosition;
  leftEar: NodePosition;
  rightEar: NodePosition;
  noseBridge: NodePosition;
  jawline: NodePosition;
}

const DEFAULT_NODES: NodesState = {
  forehead: { x: 200, y: 70 },
  leftEar: { x: 100, y: 190 },
  rightEar: { x: 300, y: 190 },
  noseBridge: { x: 200, y: 190 },
  jawline: { x: 200, y: 310 }
};

export const VirtualTryOn: React.FC<VirtualTryOnProps> = ({
  imageUrl,
  initialStyle,
  onClose
}) => {
  // State for active categories and selected items
  const [activeCategory, setActiveCategory] = useState<'hair' | 'beard' | 'glasses'>(
    initialStyle?.category || 'hair'
  );
  const [selectedHair, setSelectedHair] = useState<string>('quiff');
  const [selectedBeard, setSelectedBeard] = useState<string>('short-boxed');
  const [selectedGlasses, setSelectedGlasses] = useState<string>('aviator');

  // Load initial style selection if provided
  const [customStyleNote, setCustomStyleNote] = useState<string | null>(null);

  useEffect(() => {
    if (initialStyle) {
      setActiveCategory(initialStyle.category);
      const s = initialStyle.slug.trim().toLowerCase();
      if (initialStyle.category === 'hair') {
        if (s === 'quiff' || s === 'waves') {
          setSelectedHair(s);
          setCustomStyleNote(null);
        } else {
          // Default to quiff for other styles but inform the user
          setSelectedHair('quiff');
          setCustomStyleNote(`Using Quiff layout matrix as structural base for "${initialStyle.name}".`);
        }
      } else if (initialStyle.category === 'beard') {
        if (s === 'short-boxed' || s === 'circle-beard') {
          setSelectedBeard(s);
          setCustomStyleNote(null);
        } else {
          setSelectedBeard('short-boxed');
          setCustomStyleNote(`Using Short Boxed layout matrix as structural base for "${initialStyle.name}".`);
        }
      } else if (initialStyle.category === 'glasses') {
        if (s === 'aviator' || s === 'round-retro') {
          setSelectedGlasses(s);
          setCustomStyleNote(null);
        } else {
          setSelectedGlasses('aviator');
          setCustomStyleNote(`Using Aviator Frames layout matrix as structural base for "${initialStyle.name}".`);
        }
      }
    }
  }, [initialStyle]);

  // Landmark Nodes coordinates
  const [nodes, setNodes] = useState<NodesState>({ ...DEFAULT_NODES });
  const canvasRef = useRef<HTMLDivElement>(null);
  const [showNodes, setShowNodes] = useState<boolean>(true);

  // Sliders fine-tuning offset state
  const [sliderScaleX, setSliderScaleX] = useState<number>(1.0);
  const [sliderScaleY, setSliderScaleY] = useState<number>(1.0);
  const [sliderOffsetX, setSliderOffsetX] = useState<number>(0);
  const [sliderOffsetY, setSliderOffsetY] = useState<number>(0);
  const [sliderRotation, setSliderRotation] = useState<number>(0);
  const [sliderOpacity, setSliderOpacity] = useState<number>(0.9);

  // Computed values from nodes positioning
  const [calcTransform, setCalcTransform] = useState({
    translateX: 0,
    translateY: 0,
    scaleX: 1.0,
    scaleY: 1.0,
    rotation: 0,
    skewX: 0
  });

  // Re-calculate visual parameters when landmark nodes change
  useEffect(() => {
    const { forehead, leftEar, rightEar, noseBridge, jawline } = nodes;

    // 1. Calculate ear span (horizontal distance) for base scale mapping
    const earDistance = Math.hypot(rightEar.x - leftEar.x, rightEar.y - leftEar.y);
    const initialEarDistance = 200; // default (300 - 100)
    const baseScaleX = earDistance / initialEarDistance;

    // 2. Calculate ear-to-ear angle for rotation
    const dy = rightEar.y - leftEar.y;
    const dx = rightEar.x - leftEar.x;
    const baseRotation = Math.atan2(dy, dx) * (180 / Math.PI);

    let baseScaleY = baseScaleX;
    let baseTranslateX = 0;
    let baseTranslateY = 0;
    let baseSkewX = 0;

    if (activeCategory === 'hair') {
      // Anchored to forehead
      baseTranslateX = forehead.x - 200;
      baseTranslateY = forehead.y - 70;

      // Vertical height relative to ear line
      const earCenterY = (leftEar.y + rightEar.y) / 2;
      const foreheadHeight = earCenterY - forehead.y;
      const initialForeheadHeight = 120; // 190 - 70
      baseScaleY = Math.max(0.3, foreheadHeight / initialForeheadHeight);
    } else if (activeCategory === 'glasses') {
      // Anchored to nose bridge
      baseTranslateX = noseBridge.x - 200;
      baseTranslateY = noseBridge.y - 190;
      baseScaleY = baseScaleX; // uniform scale
    } else if (activeCategory === 'beard') {
      // Anchored to jawline
      baseTranslateX = jawline.x - 200;
      baseTranslateY = jawline.y - 310;

      // Vertical beard stretch relative to ear line
      const earCenterY = (leftEar.y + rightEar.y) / 2;
      const jawHeight = jawline.y - earCenterY;
      const initialJawHeight = 120; // 310 - 190
      baseScaleY = Math.max(0.3, jawHeight / initialJawHeight);

      // Skew based on jaw offset from nose bridge center line
      baseSkewX = (jawline.x - noseBridge.x) * 0.3;
    }

    setCalcTransform({
      translateX: baseTranslateX,
      translateY: baseTranslateY,
      scaleX: baseScaleX,
      scaleY: baseScaleY,
      rotation: baseRotation,
      skewX: baseSkewX
    });
  }, [nodes, activeCategory]);

  // Pointer dragging handler for landmark nodes
  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>, nodeName: keyof NodesState) => {
    e.preventDefault();
    const target = e.currentTarget;
    target.setPointerCapture(e.pointerId);

    const handlePointerMove = (moveEvent: PointerEvent) => {
      if (!canvasRef.current) return;
      const rect = canvasRef.current.getBoundingClientRect();
      
      // Calculate cursor position inside canvas borders
      const x = Math.min(Math.max(moveEvent.clientX - rect.left, 0), rect.width);
      const y = Math.min(Math.max(moveEvent.clientY - rect.top, 0), rect.height);
      
      setNodes(prev => ({
        ...prev,
        [nodeName]: { x, y }
      }));
    };

    const handlePointerUp = (upEvent: PointerEvent) => {
      target.releasePointerCapture(upEvent.pointerId);
      target.removeEventListener('pointermove', handlePointerMove);
      target.removeEventListener('pointerup', handlePointerUp);
    };

    target.addEventListener('pointermove', handlePointerMove);
    target.addEventListener('pointerup', handlePointerUp);
  };

  // Reset transforms
  const handleReset = () => {
    setNodes({ ...DEFAULT_NODES });
    setSliderScaleX(1.0);
    setSliderScaleY(1.0);
    setSliderOffsetX(0);
    setSliderOffsetY(0);
    setSliderRotation(0);
    setSliderOpacity(0.9);
  };

  // Active overlay asset rendering selector
  const activeAssetSlug = 
    activeCategory === 'hair' ? selectedHair : 
    activeCategory === 'beard' ? selectedBeard : 
    selectedGlasses;

  // CSS transform values combination
  const finalScaleX = calcTransform.scaleX * sliderScaleX;
  const finalScaleY = calcTransform.scaleY * sliderScaleY;
  const finalTranslateX = calcTransform.translateX + sliderOffsetX;
  const finalTranslateY = calcTransform.translateY + sliderOffsetY;
  const finalRotation = calcTransform.rotation + sliderRotation;

  const assetStyle: React.CSSProperties = {
    position: 'absolute',
    top: '50%',
    left: '50%',
    width: '240px',
    height: '240px',
    transform: `translate(-50%, -50%) translate(${finalTranslateX}px, ${finalTranslateY}px) scale(${finalScaleX}, ${finalScaleY}) rotate(${finalRotation}deg) skewX(${calcTransform.skewX}deg)`,
    transformOrigin: 'center center',
    opacity: sliderOpacity,
    pointerEvents: 'none',
    transition: 'opacity 0.15s ease',
    zIndex: 20,
  };

  return (
    <div className="fixed inset-0 z-50 bg-[#02000a]/90 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto animate-fadeIn">
      <div className="glass w-full max-w-5xl rounded-3xl border border-indigo-500/20 overflow-hidden shadow-2xl flex flex-col lg:flex-row relative">
        
        {/* CLOSE BUTTON */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 z-50 p-2.5 bg-slate-900/80 hover:bg-slate-800 text-slate-400 hover:text-white rounded-xl border border-white/5 transition"
        >
          <X className="w-5 h-5" />
        </button>

        {/* LEFT COLUMN: INTERACTIVE CANVAS VIEW */}
        <div className="lg:w-[55%] p-6 md:p-8 flex flex-col justify-center items-center border-b lg:border-b-0 lg:border-r border-white/5 bg-slate-950/40">
          
          <div className="w-full flex items-center justify-between mb-4">
            <div>
              <div className="flex items-center space-x-2">
                <Sparkles className="w-4 h-4 text-violet-400 animate-pulse" />
                <span className="text-xs font-mono font-bold tracking-widest text-indigo-300 uppercase">
                  Holographic Studio
                </span>
              </div>
              <h2 className="text-xl font-bold text-white mt-0.5">Interactive Try-On Canvas</h2>
            </div>
            
            {/* Toggle nodes checkbox */}
            <button
              onClick={() => setShowNodes(!showNodes)}
              className={`px-3 py-1.5 rounded-lg text-xs font-mono border transition-all flex items-center space-x-1.5 ${
                showNodes 
                  ? 'bg-indigo-500/10 border-indigo-500/30 text-indigo-300' 
                  : 'bg-white/5 border-white/5 text-slate-500 hover:text-slate-300'
              }`}
            >
              {showNodes ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
              <span>{showNodes ? "Hide Draggable Nodes" : "Show Draggable Nodes"}</span>
            </button>
          </div>

          {/* Canvas Wrapper */}
          <div 
            ref={canvasRef}
            className="w-full aspect-square max-w-[400px] bg-slate-900 rounded-2xl overflow-hidden border border-white/10 relative shadow-2xl select-none"
          >
            {/* User Portrait */}
            <img 
              src={imageUrl} 
              alt="Try On Target" 
              className="w-full h-full object-cover pointer-events-none"
            />
            
            {/* Neon scanner overlay grids */}
            <div className="absolute inset-0 border border-indigo-500/10 pointer-events-none z-10" />

            {/* DYNAMIC HOLOGRAPHIC STYLE ASSET */}
            <div style={assetStyle}>
              {activeCategory === 'hair' && selectedHair === 'quiff' && (
                <svg viewBox="0 0 200 200" className="w-full h-full drop-shadow-[0_0_12px_rgba(168,85,247,0.5)]">
                  <path d="M40 90C40 90 35 50 65 30C95 10 135 15 155 35C175 55 170 85 155 95C140 105 130 90 120 85C110 80 95 85 85 90C75 95 55 100 40 90Z" fill="url(#quiff-grad)" stroke="#c084fc" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
                  <path d="M50 70C60 50 80 40 110 42M70 65C85 52 115 48 135 55" stroke="#f472b6" strokeWidth="2" strokeLinecap="round" />
                  <defs>
                    <linearGradient id="quiff-grad" x1="40" y1="30" x2="160" y2="90" gradientUnits="userSpaceOnUse">
                      <stop stopColor="#8b5cf6" stopOpacity="0.6"/>
                      <stop offset="1" stopColor="#ec4899" stopOpacity="0.3"/>
                    </linearGradient>
                  </defs>
                </svg>
              )}

              {activeCategory === 'hair' && selectedHair === 'waves' && (
                <svg viewBox="0 0 200 200" className="w-full h-full drop-shadow-[0_0_12px_rgba(59,130,246,0.5)]">
                  <path d="M30 80C30 80 35 35 70 25C105 15 145 25 165 50C185 75 175 110 155 125C135 140 125 110 115 105C105 100 90 105 75 115C60 125 45 110 30 80Z" fill="url(#waves-grad)" stroke="#60a5fa" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
                  <path d="M42 62C55 50 85 45 120 52M55 82C70 70 100 68 135 75M70 100C85 90 115 90 145 98" stroke="#38bdf8" strokeWidth="2" strokeLinecap="round" />
                  <defs>
                    <linearGradient id="waves-grad" x1="30" y1="25" x2="170" y2="125" gradientUnits="userSpaceOnUse">
                      <stop stopColor="#3b82f6" stopOpacity="0.6"/>
                      <stop offset="1" stopColor="#06b6d4" stopOpacity="0.3"/>
                    </linearGradient>
                  </defs>
                </svg>
              )}

              {activeCategory === 'beard' && selectedBeard === 'short-boxed' && (
                <svg viewBox="0 0 200 200" className="w-full h-full drop-shadow-[0_0_12px_rgba(16,185,129,0.5)]">
                  <path d="M30 50C30 50 25 90 35 110C45 130 75 160 100 160C125 160 155 130 165 110C175 90 170 50 170 50C170 50 160 85 155 95C150 105 130 115 100 115C70 115 50 105 45 95C40 85 30 50 30 50Z" fill="url(#beard-boxed-grad)" stroke="#34d399" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
                  <path d="M75 105C85 112 115 112 125 105" stroke="#10b981" strokeWidth="2" strokeLinecap="round" />
                  <defs>
                    <linearGradient id="beard-boxed-grad" x1="30" y1="50" x2="170" y2="160" gradientUnits="userSpaceOnUse">
                      <stop stopColor="#10b981" stopOpacity="0.5"/>
                      <stop offset="1" stopColor="#047857" stopOpacity="0.2"/>
                    </linearGradient>
                  </defs>
                </svg>
              )}

              {activeCategory === 'beard' && selectedBeard === 'circle-beard' && (
                <svg viewBox="0 0 200 200" className="w-full h-full drop-shadow-[0_0_12px_rgba(139,92,246,0.5)]">
                  <path d="M70 105C70 95 80 90 100 90C120 90 130 95 130 105C130 115 132 125 125 135C118 145 110 150 100 150C90 150 82 145 75 135C68 125 70 115 70 105Z" fill="url(#beard-circle-grad)" stroke="#a78bfa" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
                  <path d="M80 115C85 108 115 108 120 115" stroke="#8b5cf6" strokeWidth="2" />
                  <circle cx="100" cy="130" r="10" fill="#7c3aed" fillOpacity="0.3" />
                  <defs>
                    <linearGradient id="beard-circle-grad" x1="70" y1="90" x2="130" y2="150" gradientUnits="userSpaceOnUse">
                      <stop stopColor="#8b5cf6" stopOpacity="0.5"/>
                      <stop offset="1" stopColor="#4c1d95" stopOpacity="0.2"/>
                    </linearGradient>
                  </defs>
                </svg>
              )}

              {activeCategory === 'glasses' && selectedGlasses === 'aviator' && (
                <svg viewBox="0 0 200 100" className="w-full h-full drop-shadow-[0_0_12px_rgba(245,158,11,0.5)]">
                  <path d="M20 30C20 30 25 15 55 15C85 15 85 45 80 60C75 75 40 80 25 65C10 50 20 30 20 30Z" fill="url(#glass-lens-grad)" stroke="#fbbf24" strokeWidth="3.5" strokeLinejoin="round" />
                  <path d="M180 30C180 30 175 15 145 15C115 15 115 45 120 60C125 75 160 80 175 65C190 50 180 30 180 30Z" fill="url(#glass-lens-grad)" stroke="#fbbf24" strokeWidth="3.5" strokeLinejoin="round" />
                  <path d="M85 30C92 25 108 25 115 30" stroke="#f59e0b" strokeWidth="3" strokeLinecap="round" />
                  <path d="M82 20C92 17 108 17 118 20" stroke="#f59e0b" strokeWidth="2" strokeLinecap="round" />
                  <path d="M20 30C12 32 5 28 2 25" stroke="#fbbf24" strokeWidth="2.5" strokeLinecap="round" />
                  <path d="M180 30C188 32 195 28 198 25" stroke="#fbbf24" strokeWidth="2.5" strokeLinecap="round" />
                  <defs>
                    <linearGradient id="glass-lens-grad" x1="20" y1="15" x2="80" y2="75" gradientUnits="userSpaceOnUse">
                      <stop stopColor="#fbbf24" stopOpacity="0.15"/>
                      <stop offset="1" stopColor="#f59e0b" stopOpacity="0.02"/>
                    </linearGradient>
                  </defs>
                </svg>
              )}

              {activeCategory === 'glasses' && selectedGlasses === 'round-retro' && (
                <svg viewBox="0 0 200 100" className="w-full h-full drop-shadow-[0_0_12px_rgba(34,211,238,0.5)]">
                  <circle cx="50" cy="45" r="28" fill="url(#glass-round-grad)" stroke="#22d3ee" strokeWidth="3.5" />
                  <circle cx="150" cy="45" r="28" fill="url(#glass-round-grad)" stroke="#22d3ee" strokeWidth="3.5" />
                  <path d="M78 45C88 38 112 38 122 45" stroke="#0891b2" strokeWidth="3" strokeLinecap="round" />
                  <path d="M22 45C14 45 6 40 2 35" stroke="#22d3ee" strokeWidth="2.5" strokeLinecap="round" />
                  <path d="M178 45C186 45 194 40 198 35" stroke="#22d3ee" strokeWidth="2.5" strokeLinecap="round" />
                  <defs>
                    <linearGradient id="glass-round-grad" x1="22" y1="17" x2="78" y2="73" gradientUnits="userSpaceOnUse">
                      <stop stopColor="#22d3ee" stopOpacity="0.2"/>
                      <stop offset="1" stopColor="#0891b2" stopOpacity="0.03"/>
                    </linearGradient>
                  </defs>
                </svg>
              )}
            </div>

            {/* DRAGGABLE LANDMARK NODES */}
            {showNodes && (
              <>
                {/* FOREHEAD NODE */}
                <div 
                  onPointerDown={(e) => handlePointerDown(e, 'forehead')}
                  style={{
                    position: 'absolute',
                    left: `${nodes.forehead.x}px`,
                    top: `${nodes.forehead.y}px`,
                    width: '16px',
                    height: '16px',
                    marginLeft: '-8px',
                    marginTop: '-8px',
                    borderRadius: '50%',
                    backgroundColor: '#a855f7',
                    border: '2px solid #ffffff',
                    boxShadow: '0 0 8px rgba(168, 85, 247, 0.9)',
                    cursor: 'grab',
                    zIndex: 35
                  }}
                  title="Forehead (Translates Hair)"
                  className="group flex items-center justify-center hover:scale-125 transition-transform"
                >
                  <span className="hidden group-hover:block absolute bg-slate-900 border border-white/10 px-2 py-0.5 rounded text-[8px] font-mono text-purple-300 whitespace-nowrap -top-7">
                    Forehead (Hair Height)
                  </span>
                </div>

                {/* LEFT EAR NODE */}
                <div 
                  onPointerDown={(e) => handlePointerDown(e, 'leftEar')}
                  style={{
                    position: 'absolute',
                    left: `${nodes.leftEar.x}px`,
                    top: `${nodes.leftEar.y}px`,
                    width: '16px',
                    height: '16px',
                    marginLeft: '-8px',
                    marginTop: '-8px',
                    borderRadius: '50%',
                    backgroundColor: '#ec4899',
                    border: '2px solid #ffffff',
                    boxShadow: '0 0 8px rgba(236, 72, 153, 0.9)',
                    cursor: 'grab',
                    zIndex: 35
                  }}
                  title="Left Ear (Scales & Rotates)"
                  className="group flex items-center justify-center hover:scale-125 transition-transform"
                >
                  <span className="hidden group-hover:block absolute bg-slate-900 border border-white/10 px-2 py-0.5 rounded text-[8px] font-mono text-pink-300 whitespace-nowrap -top-7">
                    Left Temple (Width)
                  </span>
                </div>

                {/* RIGHT EAR NODE */}
                <div 
                  onPointerDown={(e) => handlePointerDown(e, 'rightEar')}
                  style={{
                    position: 'absolute',
                    left: `${nodes.rightEar.x}px`,
                    top: `${nodes.rightEar.y}px`,
                    width: '16px',
                    height: '16px',
                    marginLeft: '-8px',
                    marginTop: '-8px',
                    borderRadius: '50%',
                    backgroundColor: '#ec4899',
                    border: '2px solid #ffffff',
                    boxShadow: '0 0 8px rgba(236, 72, 153, 0.9)',
                    cursor: 'grab',
                    zIndex: 35
                  }}
                  title="Right Ear (Scales & Rotates)"
                  className="group flex items-center justify-center hover:scale-125 transition-transform"
                >
                  <span className="hidden group-hover:block absolute bg-slate-900 border border-white/10 px-2 py-0.5 rounded text-[8px] font-mono text-pink-300 whitespace-nowrap -top-7">
                    Right Temple (Width)
                  </span>
                </div>

                {/* NOSE BRIDGE NODE */}
                <div 
                  onPointerDown={(e) => handlePointerDown(e, 'noseBridge')}
                  style={{
                    position: 'absolute',
                    left: `${nodes.noseBridge.x}px`,
                    top: `${nodes.noseBridge.y}px`,
                    width: '16px',
                    height: '16px',
                    marginLeft: '-8px',
                    marginTop: '-8px',
                    borderRadius: '50%',
                    backgroundColor: '#eab308',
                    border: '2px solid #ffffff',
                    boxShadow: '0 0 8px rgba(234, 179, 8, 0.9)',
                    cursor: 'grab',
                    zIndex: 35
                  }}
                  title="Nose Bridge (Shifts Frames)"
                  className="group flex items-center justify-center hover:scale-125 transition-transform"
                >
                  <span className="hidden group-hover:block absolute bg-slate-900 border border-white/10 px-2 py-0.5 rounded text-[8px] font-mono text-yellow-300 whitespace-nowrap -top-7">
                    Nose (Eyewear Focus)
                  </span>
                </div>

                {/* JAWLINE NODE */}
                <div 
                  onPointerDown={(e) => handlePointerDown(e, 'jawline')}
                  style={{
                    position: 'absolute',
                    left: `${nodes.jawline.x}px`,
                    top: `${nodes.jawline.y}px`,
                    width: '16px',
                    height: '16px',
                    marginLeft: '-8px',
                    marginTop: '-8px',
                    borderRadius: '50%',
                    backgroundColor: '#10b981',
                    border: '2px solid #ffffff',
                    boxShadow: '0 0 8px rgba(16, 185, 129, 0.9)',
                    cursor: 'grab',
                    zIndex: 35
                  }}
                  title="Jawline (Shifts Beard)"
                  className="group flex items-center justify-center hover:scale-125 transition-transform"
                >
                  <span className="hidden group-hover:block absolute bg-slate-900 border border-white/10 px-2 py-0.5 rounded text-[8px] font-mono text-emerald-300 whitespace-nowrap -top-7">
                    Jawline (Beard Profile)
                  </span>
                </div>

                {/* Connecting lines between nodes to visualize triangulation */}
                <svg className="absolute inset-0 w-full h-full pointer-events-none opacity-20">
                  <line x1={nodes.forehead.x} y1={nodes.forehead.y} x2={nodes.noseBridge.x} y2={nodes.noseBridge.y} stroke="#6366f1" strokeWidth="1" strokeDasharray="3" />
                  <line x1={nodes.leftEar.x} y1={nodes.leftEar.y} x2={nodes.noseBridge.x} y2={nodes.noseBridge.y} stroke="#6366f1" strokeWidth="1" strokeDasharray="3" />
                  <line x1={nodes.rightEar.x} y1={nodes.rightEar.y} x2={nodes.noseBridge.x} y2={nodes.noseBridge.y} stroke="#6366f1" strokeWidth="1" strokeDasharray="3" />
                  <line x1={nodes.leftEar.x} y1={nodes.leftEar.y} x2={nodes.jawline.x} y2={nodes.jawline.y} stroke="#6366f1" strokeWidth="1" strokeDasharray="3" />
                  <line x1={nodes.rightEar.x} y1={nodes.rightEar.y} x2={nodes.jawline.x} y2={nodes.jawline.y} stroke="#6366f1" strokeWidth="1" strokeDasharray="3" />
                  <line x1={nodes.noseBridge.x} y1={nodes.noseBridge.y} x2={nodes.jawline.x} y2={nodes.jawline.y} stroke="#6366f1" strokeWidth="1" strokeDasharray="3" />
                </svg>
              </>
            )}
          </div>
        </div>

        {/* RIGHT COLUMN: CONTROLLER & SELECTORS */}
        <div className="lg:w-[45%] p-6 md:p-8 flex flex-col justify-between">
          <div className="space-y-6">
            
            {/* CUSTOM REC NOTIFICATION */}
            {customStyleNote && (
              <div className="bg-indigo-950/40 border border-indigo-500/20 p-3.5 rounded-2xl flex items-start space-x-2 text-xs text-indigo-300">
                <Info className="w-4 h-4 shrink-0 mt-0.5 text-indigo-400" />
                <span>{customStyleNote}</span>
              </div>
            )}

            {/* TAB SELECTOR CATEGORY */}
            <div className="space-y-2">
              <span className="block text-[10px] font-mono font-bold tracking-widest text-slate-500 uppercase">
                1. Select Asset Category
              </span>
              <div className="flex gap-2 p-1 bg-slate-900/60 border border-white/5 rounded-xl">
                {[
                  { id: 'hair', label: 'Hair', icon: Scissors },
                  { id: 'beard', label: 'Beard', icon: User },
                  { id: 'glasses', label: 'Frames', icon: Glasses }
                ].map((cat) => {
                  const Icon = cat.icon;
                  const isActive = activeCategory === cat.id;
                  return (
                    <button
                      key={cat.id}
                      onClick={() => {
                        setActiveCategory(cat.id as any);
                        setCustomStyleNote(null);
                      }}
                      className={`flex-1 flex items-center justify-center space-x-1.5 py-2.5 rounded-lg text-xs font-semibold tracking-wide transition ${
                        isActive 
                          ? 'bg-gradient-to-r from-violet-600 to-indigo-600 text-white shadow-md' 
                          : 'text-slate-400 hover:text-slate-200 hover:bg-white/5'
                      }`}
                    >
                      <Icon className="w-4 h-4" />
                      <span>{cat.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* ASSET SELECTOR OPTIONS */}
            <div className="space-y-2">
              <span className="block text-[10px] font-mono font-bold tracking-widest text-slate-500 uppercase">
                2. Seeded SVG Variations
              </span>
              
              {activeCategory === 'hair' && (
                <div className="grid grid-cols-2 gap-3">
                  {[
                    { id: 'quiff', label: 'High-Volume Quiff', desc: 'Adds vertical focus' },
                    { id: 'waves', label: 'Textured Waves', desc: 'Adds soft side layers' }
                  ].map((item) => (
                    <button
                      key={item.id}
                      onClick={() => {
                        setSelectedHair(item.id);
                        setCustomStyleNote(null);
                      }}
                      className={`p-3 text-left rounded-xl border transition group ${
                        selectedHair === item.id 
                          ? 'bg-violet-500/10 border-violet-500/30 text-white' 
                          : 'bg-slate-900/40 border-white/5 text-slate-400 hover:border-slate-800 hover:bg-slate-900/60'
                      }`}
                    >
                      <span className={`block text-xs font-bold ${selectedHair === item.id ? 'text-violet-300' : 'text-slate-300'}`}>
                        {item.label}
                      </span>
                      <span className="block text-[10px] text-slate-500 mt-0.5">{item.desc}</span>
                    </button>
                  ))}
                </div>
              )}

              {activeCategory === 'beard' && (
                <div className="grid grid-cols-2 gap-3">
                  {[
                    { id: 'short-boxed', label: 'Short Boxed', desc: 'Clean jaw structure' },
                    { id: 'circle-beard', label: 'Circle Beard', desc: 'Rounds out the chin' }
                  ].map((item) => (
                    <button
                      key={item.id}
                      onClick={() => {
                        setSelectedBeard(item.id);
                        setCustomStyleNote(null);
                      }}
                      className={`p-3 text-left rounded-xl border transition group ${
                        selectedBeard === item.id 
                          ? 'bg-emerald-500/10 border-emerald-500/30 text-white' 
                          : 'bg-slate-900/40 border-white/5 text-slate-400 hover:border-slate-800 hover:bg-slate-900/60'
                      }`}
                    >
                      <span className={`block text-xs font-bold ${selectedBeard === item.id ? 'text-emerald-300' : 'text-slate-300'}`}>
                        {item.label}
                      </span>
                      <span className="block text-[10px] text-slate-500 mt-0.5">{item.desc}</span>
                    </button>
                  ))}
                </div>
              )}

              {activeCategory === 'glasses' && (
                <div className="grid grid-cols-2 gap-3">
                  {[
                    { id: 'aviator', label: 'Aviator Frames', desc: 'Classic double-bridge' },
                    { id: 'round-retro', label: 'Round Retro', desc: 'Softens sharp jaw edges' }
                  ].map((item) => (
                    <button
                      key={item.id}
                      onClick={() => {
                        setSelectedGlasses(item.id);
                        setCustomStyleNote(null);
                      }}
                      className={`p-3 text-left rounded-xl border transition group ${
                        selectedGlasses === item.id 
                          ? 'bg-cyan-500/10 border-cyan-500/30 text-white' 
                          : 'bg-slate-900/40 border-white/5 text-slate-400 hover:border-slate-800 hover:bg-slate-900/60'
                      }`}
                    >
                      <span className={`block text-xs font-bold ${selectedGlasses === item.id ? 'text-cyan-300' : 'text-slate-300'}`}>
                        {item.label}
                      </span>
                      <span className="block text-[10px] text-slate-500 mt-0.5">{item.desc}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* FINE TUNING SLIDERS CONTROLLERS */}
            <div className="space-y-4 pt-4 border-t border-white/5">
              <div className="flex items-center space-x-2 text-slate-400">
                <Sliders className="w-4 h-4 text-violet-400" />
                <span className="text-[10px] font-mono font-bold tracking-widest text-slate-500 uppercase">
                  3. Fine-Tuning Controller
                </span>
              </div>

              <div className="space-y-3.5">
                
                {/* Scale X */}
                <div className="space-y-1">
                  <div className="flex items-center justify-between text-xs font-mono">
                    <span className="text-slate-400">Width Scale (X)</span>
                    <span className="text-indigo-400 font-bold">{sliderScaleX.toFixed(2)}x</span>
                  </div>
                  <input 
                    type="range"
                    min="0.4"
                    max="2.5"
                    step="0.05"
                    value={sliderScaleX}
                    onChange={(e) => setSliderScaleX(parseFloat(e.target.value))}
                    className="w-full accent-indigo-500 bg-slate-950 h-1.5 rounded-lg appearance-none cursor-pointer"
                  />
                </div>

                {/* Scale Y */}
                <div className="space-y-1">
                  <div className="flex items-center justify-between text-xs font-mono">
                    <span className="text-slate-400">Height Scale (Y)</span>
                    <span className="text-indigo-400 font-bold">{sliderScaleY.toFixed(2)}x</span>
                  </div>
                  <input 
                    type="range"
                    min="0.4"
                    max="2.5"
                    step="0.05"
                    value={sliderScaleY}
                    onChange={(e) => setSliderScaleY(parseFloat(e.target.value))}
                    className="w-full accent-indigo-500 bg-slate-950 h-1.5 rounded-lg appearance-none cursor-pointer"
                  />
                </div>

                {/* Offset X */}
                <div className="space-y-1">
                  <div className="flex items-center justify-between text-xs font-mono">
                    <span className="text-slate-400">Horizontal Shift (X)</span>
                    <span className="text-indigo-400 font-bold">{sliderOffsetX}px</span>
                  </div>
                  <input 
                    type="range"
                    min="-150"
                    max="150"
                    step="1"
                    value={sliderOffsetX}
                    onChange={(e) => setSliderOffsetX(parseInt(e.target.value))}
                    className="w-full accent-indigo-500 bg-slate-950 h-1.5 rounded-lg appearance-none cursor-pointer"
                  />
                </div>

                {/* Offset Y */}
                <div className="space-y-1">
                  <div className="flex items-center justify-between text-xs font-mono">
                    <span className="text-slate-400">Vertical Shift (Y)</span>
                    <span className="text-indigo-400 font-bold">{sliderOffsetY}px</span>
                  </div>
                  <input 
                    type="range"
                    min="-150"
                    max="150"
                    step="1"
                    value={sliderOffsetY}
                    onChange={(e) => setSliderOffsetY(parseInt(e.target.value))}
                    className="w-full accent-indigo-500 bg-slate-950 h-1.5 rounded-lg appearance-none cursor-pointer"
                  />
                </div>

                {/* Rotation */}
                <div className="space-y-1">
                  <div className="flex items-center justify-between text-xs font-mono">
                    <span className="text-slate-400">Manual Rotation</span>
                    <span className="text-indigo-400 font-bold">{sliderRotation}°</span>
                  </div>
                  <input 
                    type="range"
                    min="-180"
                    max="180"
                    step="2"
                    value={sliderRotation}
                    onChange={(e) => setSliderRotation(parseInt(e.target.value))}
                    className="w-full accent-indigo-500 bg-slate-950 h-1.5 rounded-lg appearance-none cursor-pointer"
                  />
                </div>

                {/* Opacity */}
                <div className="space-y-1">
                  <div className="flex items-center justify-between text-xs font-mono">
                    <span className="text-slate-400">Asset Opacity</span>
                    <span className="text-indigo-400 font-bold">{Math.round(sliderOpacity * 100)}%</span>
                  </div>
                  <input 
                    type="range"
                    min="0.1"
                    max="1.0"
                    step="0.05"
                    value={sliderOpacity}
                    onChange={(e) => setSliderOpacity(parseFloat(e.target.value))}
                    className="w-full accent-indigo-500 bg-slate-950 h-1.5 rounded-lg appearance-none cursor-pointer"
                  />
                </div>

              </div>
            </div>

          </div>

          {/* RESET BUTTON */}
          <div className="pt-6 border-t border-white/5 flex gap-3">
            <button
              onClick={handleReset}
              className="w-full py-3 bg-slate-900 border border-slate-800 hover:bg-slate-800 text-slate-300 font-semibold rounded-xl text-xs font-mono tracking-wider uppercase transition flex items-center justify-center space-x-2"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Reset Matrix Adjustments</span>
            </button>
          </div>

        </div>

      </div>
    </div>
  );
};
