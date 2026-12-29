import { useCallback, useEffect, useId, useRef, useState, type FormEvent } from 'react';
import { Html5Qrcode } from 'html5-qrcode';
import { AlertCircle, Camera, CameraOff, Keyboard, RefreshCw, X } from 'lucide-react';
import { Button } from '../../components/ui/Button';
import type { AppLanguage } from '../../types';

interface BarcodeScannerModalProps {
  open: boolean;
  lang: AppLanguage;
  onScan: (barcode: string) => void;
  onClose: () => void;
}

type CameraState = 'starting' | 'active' | 'denied' | 'unsupported' | 'error';

export function BarcodeScannerModal({ open, lang, onScan, onClose }: BarcodeScannerModalProps) {
  const uniqueId = useId().replace(/:/g, '');
  const readerId = `refillo-qr-reader-${uniqueId}`;
  const scannerRef = useRef<Html5Qrcode | null>(null);
  const handledRef = useRef(false);

  const [cameraState, setCameraState] = useState<CameraState>('starting');
  const [manualCode, setManualCode] = useState('');
  const [attempt, setAttempt] = useState(0);

  const stopCamera = useCallback(async () => {
    const instance = scannerRef.current;
    scannerRef.current = null;
    if (!instance) return;
    try {
      if (instance.isScanning) {
        await instance.stop();
      }
      instance.clear();
    } catch {
      // Ignore cleanup errors when stream was already stopped
    }
  }, []);

  useEffect(() => {
    if (!open) {
      void stopCamera();
      return;
    }

    handledRef.current = false;
    setManualCode('');
    setCameraState('starting');

    const hasMediaDevices =
      typeof navigator !== 'undefined' &&
      Boolean(navigator.mediaDevices && navigator.mediaDevices.getUserMedia);

    if (!hasMediaDevices) {
      setCameraState('unsupported');
      return;
    }

    let cancelled = false;
    const start = async () => {
      // Allow DOM container to mount cleanly
      await new Promise((resolve) => setTimeout(resolve, 60));
      if (cancelled) return;

      const scanner = new Html5Qrcode(readerId, { verbose: false });
      scannerRef.current = scanner;

      try {
        await scanner.start(
          { facingMode: 'environment' },
          {
            fps: 10,
            qrbox: { width: 250, height: 140 },
          },
          (decodedText) => {
            if (handledRef.current) return;
            const clean = decodedText.trim();
            if (!clean) return;
            handledRef.current = true;
            if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
              navigator.vibrate(70);
            }
            void stopCamera().then(() => {
              onScan(clean);
            });
          },
          () => {
            // Ignore per-frame decode misses
          }
        );
        if (!cancelled) {
          setCameraState('active');
        }
      } catch (err) {
        if (cancelled) return;
        const msg = err instanceof Error ? err.message.toLowerCase() : String(err).toLowerCase();
        if (msg.includes('permission') || msg.includes('denied') || msg.includes('notallowed')) {
          setCameraState('denied');
        } else if (
          msg.includes('notfound') ||
          msg.includes('no camera') ||
          msg.includes('device')
        ) {
          setCameraState('unsupported');
        } else {
          setCameraState('error');
        }
        await stopCamera();
      }
    };

    void start();

    return () => {
      cancelled = true;
      void stopCamera();
    };
  }, [open, attempt, readerId, onScan, stopCamera]);

  if (!open) return null;

  const handleManualSubmit = (e: FormEvent) => {
    e.preventDefault();
    const clean = manualCode.trim();
    if (!clean) return;
    handledRef.current = true;
    void stopCamera().then(() => {
      onScan(clean);
    });
  };

  const handleClose = () => {
    void stopCamera().then(onClose);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-ink/70 p-0 backdrop-blur-[2px] sm:items-center sm:p-4">
      <div className="max-h-[94vh] w-full max-w-md overflow-y-auto rounded-t-[2rem] border-4 border-ink bg-paper p-5 shadow-retro-lg sm:rounded-[2rem] sm:p-6">
        {/* Header */}
        <div className="flex items-center justify-between border-b-3 border-ink/15 pb-3">
          <div className="flex items-center gap-2.5">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl border-3 border-ink bg-mustard">
              <Camera className="h-5 w-5 text-ink" strokeWidth={2.5} />
            </span>
            <div>
              <h2 className="font-display text-2xl font-extrabold leading-tight text-forest-dark">
                {lang === 'en' ? 'Scan Barcode' : 'बारकोड स्कैन करें'}
              </h2>
              <p className="text-[11px] font-bold text-ink/65">
                {lang === 'en'
                  ? 'Point your camera at the product barcode'
                  : 'कैमरा सामान के बारकोड के सामने रखें'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleClose}
            className="flex h-9 w-9 items-center justify-center rounded-full border-3 border-ink bg-cream hover:bg-mustard"
            aria-label="Close scanner"
          >
            <X className="h-4 w-4" strokeWidth={3} />
          </button>
        </div>

        {/* Camera Preview Container */}
        <div className="relative mt-4 overflow-hidden rounded-2xl border-3 border-ink bg-forest-dark">
          <div
            id={readerId}
            className="min-h-[220px] w-full [&_video]:rounded-xl [&_video]:object-cover"
          />

          {cameraState === 'starting' && (
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-forest-dark/95 p-4 text-center text-paper">
              <Camera className="h-8 w-8 animate-pulse text-mustard" />
              <p className="font-display text-sm font-bold">
                {lang === 'en' ? 'Opening camera...' : 'कैमरा खुल रहा है...'}
              </p>
            </div>
          )}

          {(cameraState === 'denied' ||
            cameraState === 'unsupported' ||
            cameraState === 'error') && (
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-cream p-5 text-center text-ink">
              <span className="flex h-12 w-12 items-center justify-center rounded-2xl border-3 border-ink bg-awning-soft">
                {cameraState === 'error' ? (
                  <AlertCircle className="h-6 w-6 text-awning" />
                ) : (
                  <CameraOff className="h-6 w-6 text-awning" />
                )}
              </span>
              <div>
                <p className="font-display text-base font-extrabold text-forest-dark">
                  {cameraState === 'denied'
                    ? lang === 'en'
                      ? 'Camera permission blocked'
                      : 'कैमरा की अनुमति नहीं मिली'
                    : cameraState === 'unsupported'
                      ? lang === 'en'
                        ? 'Camera not available on this device'
                        : 'इस डिवाइस पर कैमरा उपलब्ध नहीं है'
                      : lang === 'en'
                        ? 'Could not start camera'
                        : 'कैमरा शुरू नहीं हो सका'}
                </p>
                <p className="mt-1 text-xs font-bold text-ink/70">
                  {cameraState === 'denied'
                    ? lang === 'en'
                      ? 'Allow camera access in browser settings or type the barcode below.'
                      : 'ब्राउज़र सेटिंग में कैमरा चालू करें या नीचे बारकोड लिखें।'
                    : lang === 'en'
                      ? 'Use manual barcode entry below (also works with USB scanners).'
                      : 'नीचे बारकोड नंबर लिखें (USB स्कैनर भी काम करेगा)।'}
                </p>
              </div>
              {cameraState !== 'unsupported' && (
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  onClick={() => setAttempt((n) => n + 1)}
                >
                  <RefreshCw className="h-3.5 w-3.5" />
                  {lang === 'en' ? 'Retry Camera' : 'दोबारा कोशिश करें'}
                </Button>
              )}
            </div>
          )}
        </div>

        {/* Manual Barcode Fallback */}
        <form
          onSubmit={handleManualSubmit}
          className="mt-4 rounded-2xl border-3 border-ink bg-cream p-3.5"
        >
          <label className="mb-2 flex items-center gap-1.5 font-display text-xs font-extrabold uppercase tracking-wide text-forest-dark">
            <Keyboard className="h-4 w-4 text-forest" />
            {lang === 'en' ? 'Manual Barcode Entry' : 'हाथ से बारकोड लिखें'}
          </label>
          <div className="flex gap-2">
            <input
              type="text"
              inputMode="numeric"
              value={manualCode}
              onChange={(e) => setManualCode(e.target.value)}
              placeholder="8901719110023"
              className="min-w-0 flex-1 rounded-full border-3 border-ink bg-paper px-4 py-2.5 text-sm font-extrabold tabular-nums text-ink placeholder:text-ink/40 focus:outline-none focus:ring-2 focus:ring-forest"
            />
            <Button type="submit" variant="forest" size="sm" disabled={!manualCode.trim()}>
              {lang === 'en' ? 'Find' : 'खोजें'}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
