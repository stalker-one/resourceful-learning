import React, { useRef, useState } from 'react';
import {
  Camera,
  Crop,
  Image as ImageIcon,
  RotateCw,
  ScanLine,
  Sparkles,
  X,
  Zap,
} from 'lucide-react';
import { useRLStore } from '../context/RLStoreContext';
import type { RileyMessage } from '../types/rl';
import { apiUrl } from '../utils/api';
import { BrandHeaderLockup } from './RLArtwork';

export const HomeworkScannerModal: React.FC = () => {
  const { state, setOverlay, setActiveTab, pushRileyMessages } = useRLStore();
  const [imageData, setImageData] = useState<string | null>(null);
  const [rotation, setRotation] = useState(0);
  const [croppedSquare, setCroppedSquare] = useState(false);
  const [note, setNote] = useState('');
  const [scanning, setScanning] = useState(false);
  const [error, setError] = useState('');
  const [cameraActive, setCameraActive] = useState(false);
  const [torchOn, setTorchOn] = useState(false);

  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const stopCamera = () => {
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
    setCameraActive(false);
    setTorchOn(false);
  };

  const startCamera = async () => {
    setError('');
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment' },
      });
      streamRef.current = stream;
      setCameraActive(true);
      setTimeout(() => {
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }
      }, 60);
    } catch {
      setError('Camera permission unavailable in this browser. Tap Gallery to choose a photo.');
    }
  };

  const toggleFlash = async () => {
    if (!cameraActive || !streamRef.current) {
      await startCamera();
      return;
    }
    const track = streamRef.current.getVideoTracks()[0];
    if (!track) return;
    const caps = (track.getCapabilities?.() ?? {}) as { torch?: boolean };
    if (caps.torch) {
      try {
        const next = !torchOn;
        await track.applyConstraints({ advanced: [{ torch: next } as MediaTrackConstraintSet] });
        setTorchOn(next);
      } catch {
        setError('Flash is not supported on this camera lens.');
      }
    } else {
      setError('Flash control is unavailable on this browser camera.');
    }
  };

  const captureFromVideo = () => {
    if (!videoRef.current) return;
    const canvas = document.createElement('canvas');
    canvas.width = videoRef.current.videoWidth || 640;
    canvas.height = videoRef.current.videoHeight || 480;
    const ctx = canvas.getContext('2d');
    ctx?.drawImage(videoRef.current, 0, 0, canvas.width, canvas.height);
    setImageData(canvas.toDataURL('image/jpeg', 0.9));
    stopCamera();
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setImageData(reader.result);
        setRotation(0);
        setError('');
        stopCamera();
      }
    };
    reader.readAsDataURL(file);
  };

  const handleAskRiley = async () => {
    if (!imageData) return;
    setScanning(true);
    setError('');
    try {
      const mimeMatch = imageData.match(/^data:(image\/[a-zA-Z0-9+.-]+);base64,/);
      const mimeType = mimeMatch?.[1] || 'image/jpeg';

      const res = await fetch(apiUrl('/api/riley/scan'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          imageBase64: imageData,
          mimeType,
          note,
          keyStage: state.profile.keyStage,
          personality: state.profile.rileyPersonality,
          yearLabel: state.profile.yearGroup,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Could not analyse this image.');
        return;
      }

      const userMsg: RileyMessage = {
        id: `scan-u-${Date.now()}`,
        role: 'user',
        text: note ? `Scanned question (${note})` : `Scanned question: ${data.detectedQuestion || 'Homework photo'}`,
        imagePreview: imageData,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };

      const assistantMsg: RileyMessage = {
        id: `scan-a-${Date.now()}`,
        role: 'assistant',
        text: data.readable
          ? `${data.intro}\n\nDetected (${data.subject} · ${data.topic}): ${data.detectedQuestion}`
          : data.intro || 'The photo was a little unclear — could you snap a brighter, sharper shot?',
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        keyTakeaway: data.keyIdea,
        workedExample: data.steps?.length
          ? {
              title: 'Step-by-step guidance',
              steps: data.steps,
              result: data.finalNote || '',
            }
          : undefined,
        practiceQuestion: data.tryYourselfPrompt
          ? {
              prompt: data.tryYourselfPrompt,
              hint: data.tryYourselfHint || 'Use the same method step by step.',
              expectedAnswer: data.tryYourselfAnswer || 'Check with Riley',
            }
          : undefined,
        recommendedTopicIds: data.recommendedTopicId ? [data.recommendedTopicId] : [],
        followUpPrompts: ['Check my answer', 'Explain differently', 'Give me more practice'],
      };

      pushRileyMessages([userMsg, assistantMsg]);
      stopCamera();
      setOverlay({ type: 'none' });
      setActiveTab('ask');
    } catch {
      setError('Scanner failed to reach Riley. Please try again.');
    } finally {
      setScanning(false);
    }
  };

  return (
    <div className="fixed inset-y-0 left-1/2 -translate-x-1/2 w-full sm:max-w-[430px] z-50 bg-[#0A0F1D] text-white touch-scroll pb-safe sm:shadow-2xl flex flex-col">
      {/* Top White App Bar matching PDF p.32 */}
      <div className="bg-white dark:bg-slate-900 text-[#0D1B3E] dark:text-white pt-safe px-4 py-3 flex items-center justify-between border-b border-slate-200 dark:border-slate-800 shrink-0">
        <button
          onClick={() => {
            stopCamera();
            setOverlay({ type: 'none' });
          }}
          aria-label="Close scanner"
          className="min-w-[40px] min-h-[40px] rounded-xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center"
        >
          <X className="w-5 h-5" />
        </button>
        <BrandHeaderLockup stacked iconTheme={state.profile.appIconTheme} />
        <div className="w-10" />
      </div>

      {!imageData ? (
        <div className="flex-1 flex flex-col justify-between px-4 py-5 space-y-5">
          <div className="text-center space-y-1">
            <div className="inline-flex items-center gap-2 font-display font-extrabold text-xl">
              <ScanLine className="w-5 h-5 text-sky-400" />
              <span>Scan a question</span>
            </div>
            <p className="text-xs sm:text-sm text-slate-300 max-w-xs mx-auto">
              Take a clear photo of your question and ask Riley for help.
            </p>
          </div>

          {/* Dark Viewfinder with Crisp White Corner L-Brackets (PDF p.32) */}
          <div className="relative rounded-3xl bg-slate-900 border border-white/10 min-h-[300px] flex flex-col items-center justify-center p-5 overflow-hidden">
            {cameraActive ? (
              <video
                ref={videoRef}
                autoPlay
                playsInline
                className="absolute inset-0 w-full h-full object-cover"
              />
            ) : (
              <div className="text-center space-y-3 z-10">
                <div className="w-14 h-14 rounded-2xl bg-[#0056D2]/30 text-sky-300 flex items-center justify-center mx-auto">
                  <Camera className="w-7 h-7" />
                </div>
                <p className="text-xs sm:text-sm text-slate-300 max-w-[220px] mx-auto">
                  Tap the shutter button below to open your camera, or choose an image from your gallery.
                </p>
              </div>
            )}

            {/* White Corner L-Brackets Overlay */}
            <div className="relative z-10 w-full max-w-[280px] h-36 pointer-events-none my-2">
              <span className="absolute top-0 left-0 w-6 h-6 border-t-4 border-l-4 border-white rounded-tl-xl" />
              <span className="absolute top-0 right-0 w-6 h-6 border-t-4 border-r-4 border-white rounded-tr-xl" />
              <span className="absolute bottom-0 left-0 w-6 h-6 border-b-4 border-l-4 border-white rounded-bl-xl" />
              <span className="absolute bottom-0 right-0 w-6 h-6 border-b-4 border-r-4 border-white rounded-br-xl" />
            </div>

            <div className="relative z-10 mt-2 px-3.5 py-1.5 rounded-full bg-black/70 border border-white/15 text-[11px] font-medium text-slate-100 inline-flex items-center gap-1.5">
              <ScanLine className="w-3.5 h-3.5 text-sky-400" />
              <span>Position your question inside the frame</span>
            </div>
          </div>

          {error && (
            <div className="px-3 py-2 rounded-xl bg-rose-950/60 border border-rose-500/40 text-xs text-rose-200 text-center">
              {error}
            </div>
          )}

          {/* Bottom 3-Action Camera Dock (PDF p.32 left: Gallery · Shutter · Flash) */}
          <div className="pt-2 pb-4 flex items-center justify-around gap-4">
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="flex flex-col items-center gap-1.5 text-xs text-slate-200"
            >
              <span className="w-12 h-12 rounded-2xl bg-white/10 border border-white/15 flex items-center justify-center">
                <ImageIcon className="w-5 h-5" />
              </span>
              <span>Gallery</span>
            </button>

            <button
              type="button"
              onClick={() => (cameraActive ? captureFromVideo() : void startCamera())}
              aria-label={cameraActive ? 'Capture photo' : 'Open camera'}
              className="w-[72px] h-[72px] rounded-full bg-white border-4 border-[#0056D2] shadow-lg active:scale-95 transition-transform flex items-center justify-center"
            >
              <span className="w-14 h-14 rounded-full border-2 border-[#0056D2]/30" />
            </button>

            <button
              type="button"
              onClick={() => void toggleFlash()}
              className="flex flex-col items-center gap-1.5 text-xs text-slate-200"
            >
              <span
                className={`w-12 h-12 rounded-2xl border flex items-center justify-center ${
                  torchOn
                    ? 'bg-amber-400 text-slate-950 border-amber-300'
                    : 'bg-white/10 border-white/15 text-white'
                }`}
              >
                <Zap className="w-5 h-5" />
              </span>
              <span>Flash</span>
            </button>

            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleFileChange}
              className="hidden"
            />
          </div>
        </div>
      ) : (
        /* Confirm Step (PDF p.32 middle) */
        <div className="flex-1 bg-[#F6F9FE] dark:bg-slate-950 text-[#0D1B3E] dark:text-white px-4 py-5 space-y-5">
          <div className="text-center">
            <h1 className="font-display font-extrabold text-xl">Confirm your question</h1>
            <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
              Make sure your question is clear and readable before asking Riley.
            </p>
          </div>

          <div className="rounded-3xl bg-slate-900 p-4 flex items-center justify-center overflow-hidden relative">
            <img
              src={imageData}
              alt="Question preview"
              style={{ transform: `rotate(${rotation}deg)` }}
              className={`max-w-full max-h-72 rounded-2xl transition-transform ${
                croppedSquare ? 'w-60 h-60 object-cover' : 'object-contain'
              }`}
            />
          </div>

          <div className="grid grid-cols-3 gap-2.5">
            <button
              onClick={() => setCroppedSquare(!croppedSquare)}
              className="min-h-[52px] rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs font-semibold flex flex-col items-center justify-center gap-1"
            >
              <Crop className="w-4 h-4 text-[#0056D2]" />
              <span>{croppedSquare ? 'Uncrop' : 'Crop'}</span>
            </button>
            <button
              onClick={() => setRotation((r) => (r + 90) % 360)}
              className="min-h-[52px] rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs font-semibold flex flex-col items-center justify-center gap-1"
            >
              <RotateCw className="w-4 h-4 text-[#0056D2]" />
              <span>Rotate</span>
            </button>
            <button
              onClick={() => setImageData(null)}
              className="min-h-[52px] rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs font-semibold flex flex-col items-center justify-center gap-1"
            >
              <Camera className="w-4 h-4 text-[#0056D2]" />
              <span>Retake</span>
            </button>
          </div>

          <input
            type="text"
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="Anything specific you need help with? (Optional)"
            className="w-full min-h-[48px] px-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-sm text-[#0D1B3E] dark:text-white placeholder:text-slate-400"
          />

          {error && <div className="text-xs text-rose-600 text-center">{error}</div>}

          <button
            disabled={scanning}
            onClick={handleAskRiley}
            className="w-full min-h-[50px] rounded-2xl bg-[#0056D2] hover:bg-[#0046AD] text-white font-bold text-sm flex items-center justify-center gap-2 disabled:opacity-60 shadow-sm"
          >
            <Sparkles className="w-4 h-4" />
            <span>{scanning ? 'Analysing question...' : 'Ask Riley'}</span>
          </button>
        </div>
      )}
    </div>
  );
};
