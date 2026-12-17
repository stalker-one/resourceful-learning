import React, { useRef, useState } from 'react';
import {
  ArrowLeft,
  Camera,
  CheckCircle2,
  Crop,
  Image as ImageIcon,
  RotateCw,
  Sparkles,
  Upload,
} from 'lucide-react';
import { useRLStore } from '../context/RLStoreContext';
import type { RileyMessage } from '../types/rl';
import { apiUrl } from '../utils/api';

// Renders a crisp sample homework card into a PNG data URL so users can test scanning even without a physical camera
function createSampleQuestionImage(): string {
  const canvas = document.createElement('canvas');
  canvas.width = 720;
  canvas.height = 420;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#F8FAFC';
    ctx.fillRect(0, 0, 720, 420);
    ctx.strokeStyle = '#CBD5E1';
    ctx.lineWidth = 4;
    ctx.strokeRect(24, 24, 672, 372);
    ctx.fillStyle = '#1D4ED8';
    ctx.font = 'bold 28px sans-serif';
    ctx.fillText('Question 4 · GCSE Algebra', 60, 100);
    ctx.fillStyle = '#0F172A';
    ctx.font = 'bold 46px serif';
    ctx.fillText('Solve  3x + 7 = 22', 60, 210);
    ctx.fillStyle = '#64748B';
    ctx.font = '24px sans-serif';
    ctx.fillText('Show each step clearly.', 60, 300);
  }
  return canvas.toDataURL('image/png');
}

export const HomeworkScannerModal: React.FC = () => {
  const { state, setOverlay, setActiveTab, pushRileyMessages } = useRLStore();
  const [imageData, setImageData] = useState<string | null>(null);
  const [rotation, setRotation] = useState(0);
  const [croppedSquare, setCroppedSquare] = useState(false);
  const [note, setNote] = useState('');
  const [scanning, setScanning] = useState(false);
  const [error, setError] = useState('');
  const [cameraActive, setCameraActive] = useState(false);

  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const stopCamera = () => {
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
    setCameraActive(false);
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
      setError('Camera permission unavailable in this browser. Upload a photo or use the sample question below.');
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
              hint: data.tryYourselfHint || 'Use the same two-step method.',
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
    <div className="fixed inset-y-0 left-1/2 -translate-x-1/2 w-full sm:max-w-[430px] z-50 bg-slate-950/95 text-white overflow-y-auto overflow-x-hidden sm:shadow-2xl">
      <div className="px-4 py-5 space-y-5">
        <div className="flex items-center justify-between">
          <button
            onClick={() => {
              stopCamera();
              setOverlay({ type: 'none' });
            }}
            className="min-w-[44px] min-h-[44px] rounded-xl bg-white/10 flex items-center justify-center"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <span className="font-display font-bold text-base">
            {imageData ? 'Confirm your question' : 'Scan a question'}
          </span>
          <div className="w-10" />
        </div>

        {!imageData ? (
          <div className="space-y-5">
            <p className="text-xs sm:text-sm text-slate-300 text-center">
              Take a clear photo of your question and ask Riley for step-by-step help.
            </p>

            {/* Camera / Upload Frame */}
            <div className="rounded-3xl border-2 border-dashed border-sky-400/60 bg-slate-900 min-h-[300px] flex flex-col items-center justify-center p-6 relative overflow-hidden">
              {cameraActive ? (
                <>
                  <video
                    ref={videoRef}
                    autoPlay
                    playsInline
                    className="w-full h-72 object-cover rounded-2xl"
                  />
                  <button
                    onClick={captureFromVideo}
                    className="mt-4 w-16 h-16 rounded-full bg-white border-4 border-sky-400 shadow-lg"
                    aria-label="Capture photo"
                  />
                </>
              ) : (
                <div className="text-center space-y-4">
                  <div className="w-16 h-16 rounded-2xl bg-[#0056D2]/30 text-sky-400 flex items-center justify-center mx-auto">
                    <Camera className="w-8 h-8" />
                  </div>
                  <div className="text-sm font-medium text-slate-200">
                    Position your question inside the frame
                  </div>
                  <div className="flex flex-wrap justify-center gap-3">
                    <button
                      onClick={startCamera}
                      className="min-h-[44px] px-4 py-2 rounded-xl bg-[#0056D2] text-white text-xs font-semibold inline-flex items-center gap-2"
                    >
                      <Camera className="w-4 h-4" />
                      <span>Open Camera</span>
                    </button>
                    <button
                      onClick={() => fileInputRef.current?.click()}
                      className="min-h-[44px] px-4 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-semibold inline-flex items-center gap-2"
                    >
                      <Upload className="w-4 h-4" />
                      <span>Upload from Gallery</span>
                    </button>
                  </div>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleFileChange}
                    className="hidden"
                  />
                </div>
              )}
            </div>

            {error && <div className="text-xs text-rose-300 text-center">{error}</div>}

            <div className="text-center">
              <button
                onClick={() => setImageData(createSampleQuestionImage())}
                className="text-xs font-semibold text-sky-300 hover:underline inline-flex items-center gap-1.5"
              >
                <ImageIcon className="w-4 h-4" />
                <span>Try with sample question: Solve 3x + 7 = 22</span>
              </button>
            </div>
          </div>
        ) : (
          /* Confirm Step (PDF p.32 middle) */
          <div className="space-y-5">
            <p className="text-xs text-slate-300 text-center">
              Make sure your question is clear and readable before asking Riley.
            </p>

            <div className="rounded-3xl bg-slate-900 p-4 flex items-center justify-center overflow-hidden">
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
                className="min-h-[44px] rounded-xl bg-white/10 text-xs font-semibold flex items-center justify-center gap-1.5"
              >
                <Crop className="w-4 h-4" />
                <span>{croppedSquare ? 'Uncrop' : 'Crop'}</span>
              </button>
              <button
                onClick={() => setRotation((r) => (r + 90) % 360)}
                className="min-h-[44px] rounded-xl bg-white/10 text-xs font-semibold flex items-center justify-center gap-1.5"
              >
                <RotateCw className="w-4 h-4" />
                <span>Rotate</span>
              </button>
              <button
                onClick={() => setImageData(null)}
                className="min-h-[44px] rounded-xl bg-white/10 text-xs font-semibold flex items-center justify-center gap-1.5"
              >
                <Camera className="w-4 h-4" />
                <span>Retake</span>
              </button>
            </div>

            <input
              type="text"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Anything specific you need help with? (Optional)"
              className="w-full min-h-[46px] px-4 rounded-2xl bg-slate-900 border border-slate-700 text-sm text-white placeholder:text-slate-400"
            />

            {error && <div className="text-xs text-rose-300 text-center">{error}</div>}

            <button
              disabled={scanning}
              onClick={handleAskRiley}
              className="w-full min-h-[50px] rounded-2xl bg-[#0056D2] hover:bg-[#0046AD] text-white font-bold text-sm flex items-center justify-center gap-2 disabled:opacity-60"
            >
              <Sparkles className="w-4 h-4" />
              <span>{scanning ? 'Analysing question...' : 'Ask Riley'}</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
