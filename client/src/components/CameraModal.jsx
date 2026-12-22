import { useEffect, useRef, useState } from 'react';
import { Camera, RefreshCw, X } from 'lucide-react';
import { useModalAccessibility } from '../hooks/useModalAccessibility';
import { StatusBanner } from './StatusBanner';

export function CameraModal({ isOpen, onClose, onCapture }) {
  const dialogRef = useRef(null);
  const videoRef = useRef(null);
  const streamRef = useRef(null);
  const [cameraError, setCameraError] = useState(null);
  const [ready, setReady] = useState(false);

  useModalAccessibility({
    isOpen,
    containerRef: dialogRef,
    onClose,
  });

  useEffect(() => {
    if (!isOpen) {
      return undefined;
    }

    let cancelled = false;
    setCameraError(null);
    setReady(false);

    async function startCamera() {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        setCameraError('Live camera streaming is not supported in this browser. Use "Device Camera" upload instead.');
        return;
      }

      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: { ideal: 'environment' } },
          audio: false,
        });
        if (cancelled) {
          stream.getTracks().forEach((track) => track.stop());
          return;
        }
        streamRef.current = stream;
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          setReady(true);
        }
      } catch {
        setCameraError(
          'Camera permission was denied or no camera was detected. You can still upload an image file directly.'
        );
      }
    }

    startCamera();

    return () => {
      cancelled = true;
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((track) => track.stop());
        streamRef.current = null;
      }
    };
  }, [isOpen]);

  if (!isOpen) {
    return null;
  }

  function handleSnapPhoto() {
    const video = videoRef.current;
    if (!video || !video.videoWidth || !video.videoHeight) {
      return;
    }

    const canvas = document.createElement('canvas');
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const ctx = canvas.getContext('2d');
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

    canvas.toBlob(
      (blob) => {
        if (!blob) {
          setCameraError('Could not capture frame from camera.');
          return;
        }
        const capturedFile = new File([blob], `camera-garment-${Date.now()}.jpg`, {
          type: 'image/jpeg',
        });
        onCapture(capturedFile);
        onClose();
      },
      'image/jpeg',
      0.92
    );
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-charcoal-900/60 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="camera-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          onClose();
        }
      }}
    >
      <div
        ref={dialogRef}
        className="w-full max-w-lg overflow-hidden rounded-2xl border border-cream-300 bg-cream-50 shadow-receipt"
      >
        <div className="flex items-center justify-between border-b border-cream-300 px-5 py-4">
          <div className="flex items-center gap-2.5">
            <Camera className="h-5 w-5 text-forest-700" />
            <h2 id="camera-modal-title" className="text-base font-semibold text-charcoal-900">
              Capture Clothing Photo
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-charcoal-600 transition hover:bg-cream-200 hover:text-charcoal-900"
            aria-label="Close camera modal"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="p-5">
          {cameraError ? (
            <StatusBanner variant="warning" title="Camera unavailable">
              {cameraError}
            </StatusBanner>
          ) : (
            <div className="relative overflow-hidden rounded-xl border border-cream-300 bg-charcoal-900">
              <video
                ref={videoRef}
                autoPlay
                playsInline
                muted
                className="aspect-[4/3] w-full object-cover"
              />
              {!ready && (
                <div className="absolute inset-0 flex items-center justify-center bg-charcoal-900/70 text-sm text-cream-100">
                  <RefreshCw className="mr-2 h-4 w-4 animate-spin" />
                  Starting camera...
                </div>
              )}
            </div>
          )}

          <div className="mt-4 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-cream-300 bg-cream-100 px-4 py-2 text-sm font-medium text-charcoal-900 transition hover:bg-cream-200"
            >
              Cancel
            </button>
            {!cameraError && (
              <button
                type="button"
                disabled={!ready}
                onClick={handleSnapPhoto}
                className="inline-flex items-center gap-2 rounded-xl bg-forest-700 px-4 py-2 text-sm font-medium text-cream-50 transition hover:bg-forest-800 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <Camera className="h-4 w-4" />
                Capture Photo
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
