import React, { useRef, useState, useEffect } from 'react';
import { Camera, RefreshCw, AlertCircle, Video, VideoOff } from 'lucide-react';

interface WebcamCaptureProps {
  onCapture: (blob: Blob, dataUrl: string) => void;
  onError: (error: string) => void;
}

export const WebcamCapture: React.FC<WebcamCaptureProps> = ({ onCapture, onError }) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [devices, setDevices] = useState<MediaDeviceInfo[]>([]);
  const [selectedDeviceId, setSelectedDeviceId] = useState<string>('');
  const [isMirrored, setIsMirrored] = useState(true);
  const [isCameraActive, setIsCameraActive] = useState(false);
  const [permissionError, setPermissionError] = useState<string | null>(null);

  // Initialize and get list of video devices
  useEffect(() => {
    const checkDevices = async () => {
      try {
        const deviceList = await navigator.mediaDevices.enumerateDevices();
        const videoDevices = deviceList.filter(device => device.kind === 'videoinput');
        setDevices(videoDevices);
        if (videoDevices.length > 0) {
          setSelectedDeviceId(videoDevices[0].deviceId);
        }
      } catch (err) {
        console.error("Error enumerating devices:", err);
      }
    };

    checkDevices();
  }, []);

  // Handle camera start/stop
  const startCamera = async (deviceId?: string) => {
    stopCamera();
    setPermissionError(null);

    const activeDeviceId = deviceId || selectedDeviceId;
    const constraints: MediaStreamConstraints = {
      video: activeDeviceId ? { deviceId: { exact: activeDeviceId } } : true,
      audio: false
    };

    try {
      const mediaStream = await navigator.mediaDevices.getUserMedia(constraints);
      setStream(mediaStream);
      if (videoRef.current) {
        videoRef.current.srcObject = mediaStream;
      }
      setIsCameraActive(true);
    } catch (err: any) {
      console.error("Error starting camera:", err);
      let errMsg = "Unable to access the camera. Please check permissions.";
      if (err.name === 'NotAllowedError') {
        errMsg = "Camera access denied. Please grant permission in your browser settings to continue.";
      } else if (err.name === 'NotFoundError') {
        errMsg = "No camera found on this device.";
      }
      setPermissionError(errMsg);
      onError(errMsg);
    }
  };

  const stopCamera = () => {
    if (stream) {
      stream.getTracks().forEach(track => track.stop());
      setStream(null);
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    setIsCameraActive(false);
  };

  // Clean up on unmount
  useEffect(() => {
    return () => {
      stopCamera();
    };
  }, [stream]);

  // Handle device change
  const handleDeviceChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const id = e.target.value;
    setSelectedDeviceId(id);
    if (isCameraActive) {
      startCamera(id);
    }
  };

  // Capture Snapshot
  const captureSnapshot = () => {
    if (videoRef.current && canvasRef.current) {
      const video = videoRef.current;
      const canvas = canvasRef.current;
      const context = canvas.getContext('2d');

      if (context) {
        // Set canvas dimensions to match video stream
        canvas.width = video.videoWidth || 640;
        canvas.height = video.videoHeight || 480;

        // Apply mirroring to canvas if active
        context.clearRect(0, 0, canvas.width, canvas.height);
        context.save();
        if (isMirrored) {
          context.translate(canvas.width, 0);
          context.scale(-1, 1);
        }
        context.drawImage(video, 0, 0, canvas.width, canvas.height);
        context.restore();

        // Get base64 data and blob
        const dataUrl = canvas.toDataURL('image/jpeg', 0.95);
        canvas.toBlob((blob) => {
          if (blob) {
            onCapture(blob, dataUrl);
            stopCamera();
          } else {
            onError("Failed to capture image from camera.");
          }
        }, 'image/jpeg', 0.95);
      }
    }
  };

  return (
    <div className="w-full flex flex-col items-center">
      {/* Viewport Container */}
      <div className="relative w-full max-w-xl aspect-[4/3] rounded-2xl overflow-hidden glass shadow-2xl border border-indigo-500/20 flex flex-col justify-center items-center bg-[#0d0925]">
        
        {isCameraActive && (
          <>
            <video
              ref={videoRef}
              autoPlay
              playsInline
              muted
              className={`w-full h-full object-cover transition-transform duration-300 ${
                isMirrored ? 'scale-x-[-1]' : 'scale-x-[1]'
              }`}
            />

            {/* Futuristic Guide Overlay */}
            <div className="absolute inset-0 pointer-events-none flex items-center justify-center">
              <svg viewBox="0 0 100 100" className="w-full h-full opacity-70">
                {/* Outer Ring/Target details */}
                <circle cx="50" cy="50" r="48" fill="none" stroke="rgba(99, 102, 241, 0.15)" strokeWidth="0.5" />
                <circle cx="50" cy="50" r="45" fill="none" stroke="rgba(99, 102, 241, 0.1)" strokeWidth="0.5" strokeDasharray="2 2" />

                {/* Face Guide Oval */}
                <ellipse cx="50" cy="46" rx="22" ry="32" fill="none" stroke="#8b5cf6" strokeWidth="1.2" strokeDasharray="3 3" className="animate-pulse" />
                <ellipse cx="50" cy="46" rx="22.5" ry="32.5" fill="none" stroke="rgba(168, 85, 247, 0.4)" strokeWidth="0.5" />

                {/* Eye lines & center crosshairs */}
                <line x1="50" y1="5" x2="50" y2="95" stroke="rgba(99, 102, 241, 0.15)" strokeWidth="0.5" strokeDasharray="5 5" />
                <line x1="5" y1="46" x2="95" y2="46" stroke="rgba(99, 102, 241, 0.15)" strokeWidth="0.5" strokeDasharray="5 5" />

                {/* Corner details */}
                <path d="M 8 15 L 8 8 L 15 8" fill="none" stroke="#6366f1" strokeWidth="1" />
                <path d="M 92 15 L 92 8 L 85 8" fill="none" stroke="#6366f1" strokeWidth="1" />
                <path d="M 8 85 L 8 92 L 15 92" fill="none" stroke="#6366f1" strokeWidth="1" />
                <path d="M 92 85 L 92 92 L 85 92" fill="none" stroke="#6366f1" strokeWidth="1" />

                {/* Face Scan Text Overlay in guide */}
                <text x="50" y="85" fill="#a78bfa" fontSize="3" textAnchor="middle" letterSpacing="0.5" className="font-mono opacity-80">
                  ALIGN FACE INSIDE OVAL
                </text>
              </svg>
            </div>

            {/* Active Indicator */}
            <div className="absolute top-4 right-4 bg-emerald-500/20 border border-emerald-500/50 px-3 py-1 rounded-full flex items-center space-x-2 backdrop-blur-md">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-ping" />
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 absolute left-3" />
              <span className="text-[10px] font-semibold text-emerald-400 font-mono uppercase tracking-wider">Live Video</span>
            </div>
          </>
        )}

        {/* Inactive camera cover state */}
        {!isCameraActive && (
          <div className="flex flex-col items-center justify-center p-6 text-center text-slate-400">
            <div className="w-20 h-20 rounded-full bg-indigo-500/10 flex items-center justify-center border border-indigo-500/20 mb-4 shadow-inner">
              <Camera className="w-10 h-10 text-indigo-400" />
            </div>
            <h3 className="text-lg font-semibold text-slate-200 mb-1">Webcam Ready</h3>
            <p className="text-sm max-w-sm mb-6 text-slate-400 leading-relaxed">
              Activate your camera to scan your face structure directly and get real-time facial analytics.
            </p>
            <button
              onClick={() => startCamera()}
              className="px-6 py-3 bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 text-white rounded-xl font-medium shadow-lg hover:shadow-indigo-500/20 transition duration-300 transform hover:-translate-y-0.5 flex items-center space-x-2"
            >
              <Video className="w-5 h-5" />
              <span>Start Webcam</span>
            </button>
          </div>
        )}

        {/* Hidden rendering canvas */}
        <canvas ref={canvasRef} className="hidden" />

        {/* Camera error displays */}
        {permissionError && (
          <div className="absolute bottom-4 left-4 right-4 glass-light border border-red-500/30 text-red-200 px-4 py-3 rounded-xl flex items-start space-x-3 shadow-lg">
            <AlertCircle className="w-5 h-5 text-red-400 shrink-0 mt-0.5" />
            <div className="text-xs text-left leading-relaxed">
              <p className="font-semibold text-red-300">Camera Access Issue</p>
              <p className="opacity-90">{permissionError}</p>
            </div>
          </div>
        )}
      </div>

      {/* Control panel for active camera */}
      {isCameraActive && (
        <div className="mt-6 w-full max-w-xl flex flex-col md:flex-row md:items-center justify-between gap-4 glass-light p-4 rounded-2xl border border-white/5">
          {/* Device Selector */}
          <div className="flex-1 flex items-center space-x-2">
            <span className="text-xs font-medium text-indigo-300 uppercase tracking-wider font-mono shrink-0">Source:</span>
            <select
              value={selectedDeviceId}
              onChange={handleDeviceChange}
              className="w-full text-sm bg-slate-900/60 border border-slate-700/50 rounded-xl px-3 py-2 text-slate-200 focus:outline-none focus:border-violet-500 transition"
            >
              {devices.map(device => (
                <option key={device.deviceId} value={device.deviceId}>
                  {device.label || `Camera ${devices.indexOf(device) + 1}`}
                </option>
              ))}
            </select>
          </div>

          {/* Capture Controls */}
          <div className="flex items-center justify-center md:justify-end gap-3">
            <button
              onClick={() => setIsMirrored(!isMirrored)}
              className="p-2.5 bg-slate-800/80 hover:bg-slate-700/80 border border-slate-700/50 text-slate-300 rounded-xl transition duration-200"
              title="Flip Horizontal (Mirror)"
            >
              <RefreshCw className="w-5 h-5" />
            </button>

            <button
              onClick={stopCamera}
              className="px-4 py-2.5 bg-slate-800/80 hover:bg-red-950/40 border border-slate-700/50 text-slate-300 hover:text-red-400 rounded-xl transition duration-200 flex items-center space-x-1.5"
            >
              <VideoOff className="w-4.5 h-4.5" />
              <span className="text-sm font-medium">Off</span>
            </button>

            <button
              onClick={captureSnapshot}
              className="px-5 py-2.5 bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-slate-950 rounded-xl font-semibold shadow-lg hover:shadow-emerald-500/20 transition duration-300 transform hover:-translate-y-0.5 flex items-center space-x-2 font-mono uppercase tracking-wider"
            >
              <Camera className="w-5 h-5" />
              <span>Capture Scan</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
