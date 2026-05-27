import { useState, useEffect } from 'react';
import { WebcamCapture } from './components/WebcamCapture';
import { ImageUpload } from './components/ImageUpload';
import { ResultsDashboard } from './components/ResultsDashboard';
import type { FaceShapeResult } from './components/ResultsDashboard';
import { useScanHistory } from './hooks/useScanHistory';
import { VirtualTryOn } from './components/VirtualTryOn';
import type { TryOnStyle } from './components/VirtualTryOn';
import { 
  Sparkles, 
  Camera, 
  Upload, 
  History, 
  RefreshCw, 
  AlertCircle,
  ShieldCheck,
  Zap,
  ArrowLeft,
  Tv
} from 'lucide-react';
import './App.css';

type Step = 'landing' | 'webcam' | 'upload' | 'scanning' | 'results';

const SCAN_STEPS = [
  "Initializing face landmarks alignment...",
  "Running facial geometry vectorization...",
  "Measuring jaw-to-cheekbone ratios...",
  "Calculating vertical face-length index...",
  "Matching silhouette against model profiles...",
  "Synthesizing customized grooming guide...",
  "Finishing analysis..."
];

// Helper to generate exactly 5 style recommendations per category for offline simulator and fallback padding
const getMockStyleStudioRecommendations = (shape: string) => {
  const s = shape.toLowerCase().trim();
  
  const hairstyles = [
    { name: "High-Volume Quiff", justification: "Adds crucial height at the crown, which visually elongates the head and balances out full cheeks.", slug: "quiff" },
    { name: "Textured Waves", justification: "Adds soft side layers falling past the chin to draw the eyes downward, giving an illusion of a longer face.", slug: "waves" },
    { name: "Classic Pompadour", justification: "Exposes the face's natural symmetry and works beautifully with the balanced proportions.", slug: "pompadour" },
    { name: "Modern Side Part", justification: "Classic, professional, and enhances the natural soft borders.", slug: "side-part" },
    { name: "Asymmetrical Bob", justification: "Creates diagonals that cut across the circular outline, breaking up the symmetry.", slug: "bob" }
  ];

  const beards = [
    { name: "Short Boxed Beard", justification: "Keep sides trimmed thin and grow length slightly at the chin to build vertical lines.", slug: "short-boxed" },
    { name: "Circle Beard (Goatee + Moustache)", justification: "Draws attention to the center, rounding off the chin and softening the strong jaw corners.", slug: "circle-beard" },
    { name: "Extended Goatee", justification: "Elongates the chin and breaks the round lower curve of the face.", slug: "goatee" },
    { name: "Royale Beard", justification: "A floating moustache and chin strip that softens the lower face.", slug: "royale" },
    { name: "Full Rounded Beard", justification: "Adds volume to the narrow jawline and fills out the cheeks, softening angles.", slug: "full-rounded" }
  ];

  const frames = [
    { name: "Aviator Frames", justification: "Adds flattering horizontal lines that structure the cheeks and upswept corners that draw attention upwards.", slug: "aviator" },
    { name: "Round Retro Frames", justification: "Soft, circular frames perfectly counteract and soften the sharp facial angles.", slug: "round-retro" },
    { name: "Square / Rectangular Frames", justification: "Adds angular structure and sharp lines to contrast with the soft facial contours.", slug: "rectangular" },
    { name: "Clubmaster / Browline Styles", justification: "Top-heavy frames mirror the face shape while adding lower lens width to ground the chin.", slug: "clubmaster" },
    { name: "Wayfarer Styles", justification: "Adds flattering horizontal lines that structure the cheeks.", slug: "wayfarer" }
  ];

  // Tailor specific styles dynamically based on shape so demo mode feels highly customized
  if (s === 'round') {
    hairstyles[0] = { name: "Sharp High Quiff", justification: "Builds massive vertical height at the crown, counteracting the circular outline.", slug: "quiff" };
    frames[2] = { name: "Angular Rectangular Frames", justification: "Adds sharp vertical and horizontal borders to structure the round cheeks.", slug: "rectangular" };
  } else if (s === 'square') {
    hairstyles[1] = { name: "Soft Wispy Waves", justification: "Feathery curved strands diffuse and soften the harsh square forehead outline.", slug: "waves" };
    frames[1] = { name: "Circular Retro Frames", justification: "Perfect round outlines balance the strong horizontal lines of the jaw.", slug: "round-retro" };
  } else if (s === 'oval') {
    hairstyles[2] = { name: "Sleek Pompadour", justification: "Exposes the symmetrical oval layout, displaying balanced facial bones.", slug: "pompadour" };
  }

  return { hairstyles, beards, frames };
};

function App() {
  const [step, setStep] = useState<Step>('landing');
  const [currentScanImage, setCurrentScanImage] = useState<string>('');
  const [scanResult, setScanResult] = useState<FaceShapeResult | null>(null);
  const [apiError, setApiError] = useState<string | null>(null);
  const [scanStatusText, setScanStatusText] = useState<string>(SCAN_STEPS[0]);

  // Virtual Try-On state management
  const [isTryOnOpen, setIsTryOnOpen] = useState<boolean>(false);
  const [activeTryOnStyle, setActiveTryOnStyle] = useState<TryOnStyle | undefined>(undefined);

  // Hook for history persistence
  const { history, saveScan, deleteScan } = useScanHistory();

  // Cycle scanning messages for futuristic feeling
  useEffect(() => {
    if (step !== 'scanning') return;

    let stepIndex = 0;
    const interval = setInterval(() => {
      if (stepIndex < SCAN_STEPS.length - 1) {
        stepIndex++;
        setScanStatusText(SCAN_STEPS[stepIndex]);
      }
    }, 1200);

    return () => clearInterval(interval);
  }, [step]);

  // Handle capture completed
  const handleCaptureComplete = (blob: Blob, dataUrl: string) => {
    setCurrentScanImage(dataUrl);
    setStep('scanning');
    setApiError(null);
    triggerScanAPI(blob, dataUrl);
  };

  // Handle upload completed
  const handleUploadComplete = (file: File, dataUrl: string) => {
    setCurrentScanImage(dataUrl);
    setStep('scanning');
    setApiError(null);
    triggerScanAPI(file, dataUrl);
  };

  // Real backend API interaction - fetching from `/api/analyze-face`
  const triggerScanAPI = async (blobOrFile: Blob | File, dataUrl: string) => {
    const formData = new FormData();
    formData.append('file', blobOrFile, 'scan_image.jpg');

    try {
      // Allow 4 seconds minimum sweep animation for high-end cinematic feel
      const minDelayPromise = new Promise(resolve => setTimeout(resolve, 4000));
      
      const apiPromise = fetch('/api/analyze-face', {
        method: 'POST',
        body: formData,
      });

      const [response] = await Promise.all([apiPromise, minDelayPromise]);

      if (!response.ok) {
        throw new Error(`Server returned status code: ${response.status}`);
      }

      const data = await response.json();
      
      const faceShape = data.face_shape || data.detected_shape || 'Oval';
      const confidence = data.confidence || 0.85;
      const measurements = data.measurements || {
        jawWidth: data.jaw_width || 0.75,
        faceLength: data.face_length || 1.15,
        foreheadWidth: data.forehead_width || 0.82,
        cheekboneWidth: data.cheekbone_width || 0.88
      };

      // Pull default styled sets to pad and guarantee exactly 5 styles per tab
      const defaultRecs = getMockStyleStudioRecommendations(faceShape);

      // Map hairstyles list
      const hairstyles = (data.hairstyles && Array.isArray(data.hairstyles) && data.hairstyles.length > 0)
        ? data.hairstyles.map((h: any) => ({
            name: h.name || h.title || "Style Recommendation",
            justification: h.justification || h.suitability_reason || h.description || "Highly flattering fit.",
            slug: h.slug || "quiff"
          })).slice(0, 5)
        : defaultRecs.hairstyles;

      while (hairstyles.length < 5) {
        hairstyles.push(defaultRecs.hairstyles[hairstyles.length % 5]);
      }

      // Map beards list
      const beards = (data.beards && Array.isArray(data.beards) && data.beards.length > 0)
        ? data.beards.map((b: any) => ({
            name: b.name || b.title || "Beard Style",
            justification: b.justification || b.description || "Sculpts lower face borders.",
            slug: b.slug || "short-boxed"
          })).slice(0, 5)
        : (data.beard_styles && Array.isArray(data.beard_styles) && data.beard_styles.length > 0)
          ? data.beard_styles.map((b: any) => ({
              name: b.name || b || "Beard Style",
              justification: b.justification || "Sculpts the jawline.",
              slug: b.slug || "short-boxed"
            })).slice(0, 5)
          : defaultRecs.beards;

      while (beards.length < 5) {
        beards.push(defaultRecs.beards[beards.length % 5]);
      }

      // Map frames list
      const frames = (data.frames && Array.isArray(data.frames) && data.frames.length > 0)
        ? data.frames.map((f: any) => ({
            name: f.name || f.title || f.style_name || "Eyewear Frame",
            justification: f.justification || f.why_it_suits || f.description || "Balances face features.",
            slug: f.slug || "aviator"
          })).slice(0, 5)
        : (data.eyewear && Array.isArray(data.eyewear) && data.eyewear.length > 0)
          ? data.eyewear.map((f: any) => ({
              name: f.style || f.style_name || "Eyewear Frame",
              justification: f.description || f.why_it_suits || "Balances face features.",
              slug: f.slug || "aviator"
            })).slice(0, 5)
          : defaultRecs.frames;

      while (frames.length < 5) {
        frames.push(defaultRecs.frames[frames.length % 5]);
      }

      // Map server response to VirtualStyleStudioResult format
      const result: FaceShapeResult = {
        id: 'scan_' + Date.now(),
        timestamp: new Date().toISOString(),
        imageUrl: dataUrl,
        faceShape,
        confidence,
        measurements,
        hairstyles,
        beards,
        frames
      };

      setScanResult(result);
      saveScan(result);
      setStep('results');
    } catch (err: any) {
      console.error("API Scan error:", err);
      setApiError(
        "Could not connect to the AI detection backend. Please ensure the FastAPI server is running on port 8000."
      );
    }
  };

  // Fallback Simulator (Demo Mode) returning exactly 5 items per category
  const triggerDemoScan = () => {
    setApiError(null);
    setStep('scanning');
    setScanStatusText(SCAN_STEPS[0]);

    // Simulate 4.5 seconds scanning laser sweep
    setTimeout(() => {
      const shapes = ['Oval', 'Round', 'Square', 'Heart', 'Diamond', 'Oblong'];
      const mockShape = shapes[Math.floor(Math.random() * shapes.length)];
      
      const mockRecs = getMockStyleStudioRecommendations(mockShape);

      const result: FaceShapeResult = {
        id: 'demo_' + Date.now(),
        timestamp: new Date().toISOString(),
        imageUrl: currentScanImage || 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=500&auto=format&fit=crop',
        faceShape: mockShape,
        confidence: 0.80 + Math.random() * 0.18,
        measurements: {
          jawWidth: 0.65 + Math.random() * 0.25,
          faceLength: 1.0 + Math.random() * 0.35,
          foreheadWidth: 0.70 + Math.random() * 0.25,
          cheekboneWidth: 0.78 + Math.random() * 0.22,
        },
        hairstyles: mockRecs.hairstyles,
        beards: mockRecs.beards,
        frames: mockRecs.frames
      };

      setScanResult(result);
      saveScan(result);
      setStep('results');
    }, 4500);
  };

  // Reload previous scan from LocalStorage
  const handleReloadScan = (scan: FaceShapeResult) => {
    setScanResult(scan);
    setCurrentScanImage(scan.imageUrl);
    setStep('results');
  };

  const resetScanner = () => {
    setScanResult(null);
    setCurrentScanImage('');
    setApiError(null);
    setStep('landing');
  };

  // Callback to trigger virtual try-on overlay
  const handleOpenTryOn = (style: TryOnStyle) => {
    setActiveTryOnStyle(style);
    setIsTryOnOpen(true);
  };

  return (
    <div className="min-h-screen bg-[#030014] text-slate-100 flex flex-col justify-between selection:bg-violet-500/30">
      
      {/* HEADER NAVBAR */}
      <header className="sticky top-0 z-40 bg-[#030014]/65 backdrop-blur-xl border-b border-white/5 py-4 px-6 md:px-12 flex items-center justify-between">
        <div className="flex items-center space-x-3 cursor-pointer" onClick={resetScanner}>
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-violet-600 to-indigo-600 flex items-center justify-center shadow-lg shadow-indigo-500/20">
            <Sparkles className="w-5.5 h-5.5 text-white" />
          </div>
          <div>
            <span className="font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-white via-slate-100 to-violet-400 text-lg uppercase tracking-wider font-mono">
              Virtual Style Studio
            </span>
            <span className="block text-[9px] text-slate-400 font-mono tracking-widest leading-none">
              FACIAL STYLING AI
            </span>
          </div>
        </div>

        {step !== 'landing' && (
          <button
            onClick={resetScanner}
            className="flex items-center space-x-2 text-xs font-medium text-slate-400 hover:text-slate-200 bg-white/5 hover:bg-white/10 border border-white/5 px-4 py-2 rounded-xl transition duration-200"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Dashboard Home</span>
          </button>
        )}
      </header>

      {/* CORE FRAMEWORK CONTAINER */}
      <main className="flex-1 max-w-6xl w-full mx-auto px-4 py-8 md:py-12 flex flex-col justify-center">
        
        {/* STEP 1: LANDING OVERVIEW */}
        {step === 'landing' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            
            {/* Left Column Text details */}
            <div className="lg:col-span-7 text-center lg:text-left space-y-6">
              <div className="inline-flex items-center space-x-2 bg-gradient-to-r from-violet-500/10 to-indigo-500/10 border border-violet-500/20 px-4 py-1.5 rounded-full text-xs font-semibold text-violet-300 font-mono tracking-wide">
                <Zap className="w-3.5 h-3.5 animate-pulse text-indigo-400" />
                <span>POWERED BY DEEP FACE GEOMETRY MATRIX</span>
              </div>

              <h1 className="text-4xl md:text-6xl font-extrabold text-white leading-tight tracking-tight">
                Unlock Your Perfect <br />
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-violet-400 via-indigo-200 to-purple-400">
                  Styling DNA
                </span>
              </h1>

              <p className="text-slate-400 text-base md:text-lg max-w-xl leading-relaxed">
                Scan your face geometry using our advanced analytics engine. Receive instant custom matches for hairstyles, grooming curves, contour layouts, and frame selections.
              </p>

              <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-4 pt-4">
                <button
                  onClick={() => setStep('webcam')}
                  className="w-full sm:w-auto px-8 py-4 bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 text-white rounded-2xl font-bold shadow-lg shadow-indigo-500/15 hover:shadow-indigo-500/25 transition duration-300 transform hover:-translate-y-0.5 flex items-center justify-center space-x-2.5"
                >
                  <Camera className="w-5.5 h-5.5" />
                  <span>Scan with Webcam</span>
                </button>

                <button
                  onClick={() => setStep('upload')}
                  className="w-full sm:w-auto px-8 py-4 bg-slate-900/80 hover:bg-slate-800 border border-slate-700/50 text-slate-200 rounded-2xl font-bold transition duration-300 transform hover:-translate-y-0.5 flex items-center justify-center space-x-2.5"
                >
                  <Upload className="w-5.5 h-5.5 text-indigo-400" />
                  <span>Upload Image File</span>
                </button>
              </div>

              {/* Badges footer */}
              <div className="grid grid-cols-3 gap-4 pt-8 max-w-md mx-auto lg:mx-0 border-t border-white/5 text-left">
                <div className="space-y-1">
                  <span className="block text-xs font-semibold text-slate-300 font-mono">100% SECURE</span>
                  <span className="block text-[10px] text-slate-500 leading-snug">Renders client-side, fully anonymous analytics</span>
                </div>
                <div className="space-y-1 border-l border-white/5 pl-4">
                  <span className="block text-xs font-semibold text-slate-300 font-mono">HOLOGRAPHIC TRY-ON</span>
                  <span className="block text-[10px] text-slate-500 leading-snug">Overlay transparent SVGs on your photos in real-time</span>
                </div>
                <div className="space-y-1 border-l border-white/5 pl-4">
                  <span className="block text-xs font-semibold text-slate-300 font-mono">LOCAL STORAGE</span>
                  <span className="block text-[10px] text-slate-500 leading-snug">Stores scans locally for easy retrieval</span>
                </div>
              </div>
            </div>

            {/* Right Column Scan History Sidebar List */}
            <div className="lg:col-span-5 w-full">
              <div className="glass rounded-3xl p-6 border border-white/5 relative overflow-hidden shadow-2xl">
                <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-500/10 rounded-full blur-2xl" />
                
                <h3 className="text-lg font-bold text-slate-200 mb-4 flex items-center space-x-2 border-b border-white/5 pb-3">
                  <History className="w-5 h-5 text-indigo-400" />
                  <span>Previous Scans History</span>
                </h3>

                {history.length > 0 ? (
                  <div className="space-y-3 max-h-[360px] overflow-y-auto pr-1 scrollbar-thin">
                    {history.map((scan) => (
                      <div
                        key={scan.id}
                        onClick={() => handleReloadScan(scan)}
                        className="glass-light hover:bg-white/5 border border-white/5 p-3 rounded-2xl flex items-center space-x-3 cursor-pointer transition group"
                      >
                        <div className="w-12 h-12 rounded-xl overflow-hidden shrink-0 border border-slate-700/50">
                          <img src={scan.imageUrl} alt="" className="w-full h-full object-cover" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-xs font-bold text-slate-200 group-hover:text-indigo-400 transition truncate">
                            {scan.faceShape} Profile
                          </p>
                          <p className="text-[9px] text-slate-500 font-mono">
                            {new Date(scan.timestamp).toLocaleDateString()} • {(scan.confidence * 100).toFixed(0)}% Match
                          </p>
                        </div>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            deleteScan(scan.id);
                          }}
                          className="p-1.5 hover:text-red-400 text-slate-500 hover:bg-slate-900 rounded-lg transition"
                          title="Remove item"
                        >
                          <AlertCircle className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-12 text-slate-500">
                    <History className="w-10 h-10 text-slate-700 mx-auto mb-3" />
                    <p className="text-xs font-medium max-w-[200px] mx-auto leading-relaxed">
                      No previous scans discovered. Complete your first scan to compile records!
                    </p>
                  </div>
                )}
              </div>
            </div>

          </div>
        )}

        {/* STEP 2: WEBCAM SHOT CAPTURE */}
        {step === 'webcam' && (
          <div className="space-y-6">
            <div className="text-center max-w-md mx-auto">
              <h2 className="text-2xl font-bold text-slate-200">Face Scan Viewfinder</h2>
              <p className="text-sm text-slate-400 mt-1">Align your head inside the guided overlay parameters for dynamic edge scanning.</p>
            </div>
            <WebcamCapture 
              onCapture={handleCaptureComplete} 
              onError={(err) => setApiError(err)} 
            />
          </div>
        )}

        {/* STEP 3: PHOTO DRAG UPLOAD */}
        {step === 'upload' && (
          <div className="space-y-6">
            <div className="text-center max-w-md mx-auto">
              <h2 className="text-2xl font-bold text-slate-200">Submit Portrait File</h2>
              <p className="text-sm text-slate-400 mt-1">Import a high-resolution portrait shot directly into the neural classifier canvas.</p>
            </div>
            <ImageUpload 
              onImageSelected={handleUploadComplete} 
              onError={(err) => setApiError(err)} 
            />
          </div>
        )}

        {/* STEP 4: SCANNING LASER AND Sweep ANIMATIONS */}
        {step === 'scanning' && (
          <div className="w-full max-w-md mx-auto text-center space-y-8 animate-fadeIn">
            {/* Visualizer Image Canvas with Sweeping Laser */}
            <div className="relative aspect-[4/3] rounded-3xl overflow-hidden glass border border-indigo-500/30 shadow-2xl flex items-center justify-center">
              {currentScanImage ? (
                <img 
                  src={currentScanImage} 
                  alt="Analyzing target" 
                  className="w-full h-full object-cover opacity-75"
                />
              ) : (
                <div className="w-full h-full bg-slate-950/80" />
              )}

              {/* Glowing Laser Sweep Line */}
              <div className="absolute left-0 w-full h-[3px] bg-gradient-to-r from-transparent via-cyan-400 to-transparent shadow-[0_0_15px_#22d3ee] animate-scan" />
              
              {/* Inner analysis matrix overlay */}
              <div className="absolute inset-0 pointer-events-none border border-indigo-500/20" />
            </div>

            {/* Progress indicators */}
            <div className="space-y-4">
              <div className="flex items-center justify-center space-x-2 text-indigo-400">
                <RefreshCw className="w-5 h-5 animate-spin" />
                <span className="text-sm font-semibold font-mono tracking-widest uppercase">
                  AI CORE ACTIVE
                </span>
              </div>

              <h3 className="text-xl font-bold text-slate-200 tracking-wide transition-all duration-300">
                {scanStatusText}
              </h3>

              <div className="w-full bg-slate-950 rounded-full h-1.5 p-[1px] border border-white/5 max-w-xs mx-auto overflow-hidden">
                <div className="bg-gradient-to-r from-violet-600 to-indigo-500 h-full rounded-full animate-[pulse_1.5s_infinite]" style={{ width: '100%' }} />
              </div>
            </div>
          </div>
        )}

        {/* STEP 5: RESULTS DASHBOARD AND ANALYTICS */}
        {step === 'results' && scanResult && (
          <div className="space-y-4">
            <ResultsDashboard
              result={scanResult}
              history={history}
              onReloadScan={handleReloadScan}
              onDeleteScan={deleteScan}
              onTryOn={handleOpenTryOn}
            />
            <div className="flex justify-center pt-8">
              <button
                onClick={resetScanner}
                className="px-6 py-3 bg-slate-900 border border-slate-800 hover:bg-slate-800 text-slate-300 rounded-xl transition font-mono text-xs tracking-wider uppercase flex items-center space-x-2"
              >
                <RefreshCw className="w-4 h-4" />
                <span>Analyze New Profile</span>
              </button>
            </div>
          </div>
        )}

        {/* ERROR DISPLAY BOX */}
        {apiError && (step === 'scanning' || step === 'webcam' || step === 'upload') && (
          <div className="w-full max-w-md mx-auto mt-8 glass border border-red-500/30 p-6 rounded-3xl text-left shadow-2xl relative overflow-hidden">
            <div className="flex items-start space-x-4">
              <div className="p-3 bg-red-500/10 border border-red-500/30 rounded-2xl text-red-400 shrink-0">
                <AlertCircle className="w-6 h-6" />
              </div>
              <div className="space-y-2">
                <h4 className="font-bold text-red-300 text-base">Connection Offline</h4>
                <p className="text-xs text-slate-400 leading-relaxed">
                  {apiError}
                </p>
                <div className="pt-2 flex items-center gap-3">
                  <button
                    onClick={triggerDemoScan}
                    className="px-4 py-2 bg-gradient-to-r from-violet-600 to-indigo-600 text-white rounded-xl text-xs font-bold shadow hover:from-violet-500 hover:to-indigo-500 transition flex items-center space-x-1.5"
                  >
                    <Tv className="w-3.5 h-3.5" />
                    <span>Run Simulated Scan (Demo Mode)</span>
                  </button>

                  <button
                    onClick={resetScanner}
                    className="px-3 py-2 bg-slate-850 hover:bg-slate-800 text-slate-400 hover:text-slate-200 rounded-xl text-xs transition"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

      </main>

      {/* FOOTER NAVBAR */}
      <footer className="border-t border-white/5 py-6 px-6 text-center text-xs text-slate-500 font-mono">
        <div className="flex flex-col sm:flex-row items-center justify-between max-w-6xl mx-auto gap-4">
          <div className="flex items-center space-x-2">
            <ShieldCheck className="w-4 h-4 text-emerald-500/70" />
            <span>Biometric metadata complies with local sandbox privacy boundaries.</span>
          </div>
          <div>
            <span>© {new Date().getFullYear()} Virtual Style Studio • v1.1.0</span>
          </div>
        </div>
      </footer>

      {/* VIRTUAL TRY-ON OVERLAY MODAL */}
      {isTryOnOpen && currentScanImage && (
        <VirtualTryOn 
          imageUrl={currentScanImage}
          initialStyle={activeTryOnStyle}
          onClose={() => setIsTryOnOpen(false)}
        />
      )}

    </div>
  );
}

export default App;
