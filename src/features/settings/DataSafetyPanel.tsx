import { useRef, useState, type ChangeEvent } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Database,
  Download,
  HardDrive,
  Smartphone,
  Upload,
} from 'lucide-react';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import {
  downloadBackupJson,
  parseBackupFile,
  restoreBackupPayload,
  type RefilloBackupFile,
} from '../../db/backup';
import { getCurrentSyncMode } from '../../db/syncArchitecture';
import { usePwaInstall } from '../../hooks/usePwaInstall';
import type { AppLanguage } from '../../types';

interface DataSafetyPanelProps {
  lang: AppLanguage;
  productCount: number;
  salesCount: number;
  movementCount: number;
}

export function DataSafetyPanel({
  lang,
  productCount,
  salesCount,
  movementCount,
}: DataSafetyPanelProps) {
  const fileRef = useRef<HTMLInputElement>(null);
  const { canInstall, installed, installApp } = usePwaInstall();

  const [message, setMessage] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);
  const [pendingBackup, setPendingBackup] = useState<RefilloBackupFile | null>(null);
  const [busy, setBusy] = useState(false);

  const syncMode = getCurrentSyncMode();

  const handleExport = async () => {
    setMessage(null);
    setBusy(true);
    try {
      await downloadBackupJson();
      setMessage({
        type: 'ok',
        text:
          lang === 'en'
            ? 'JSON backup downloaded successfully.'
            : 'JSON बैकअप डाउनलोड हो गया।',
      });
    } catch {
      setMessage({
        type: 'err',
        text:
          lang === 'en'
            ? 'Could not export backup. Please try again.'
            : 'बैकअप एक्सपोर्ट नहीं हो पाया। दोबारा कोशिश करें।',
      });
    } finally {
      setBusy(false);
    }
  };

  const handleFileChange = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setMessage(null);
    setPendingBackup(null);
    try {
      const parsed = await parseBackupFile(file);
      setPendingBackup(parsed);
    } catch (err) {
      setMessage({
        type: 'err',
        text: err instanceof Error ? err.message : 'Invalid backup file.',
      });
    }
  };

  const confirmRestore = async () => {
    if (!pendingBackup) return;
    setBusy(true);
    setMessage(null);
    try {
      await restoreBackupPayload(pendingBackup);
      setPendingBackup(null);
      setMessage({
        type: 'ok',
        text:
          lang === 'en'
            ? 'Backup restored to IndexedDB successfully!'
            : 'बैकअप सफलतापूर्वक रिस्टोर हो गया!',
      });
    } catch {
      setMessage({
        type: 'err',
        text:
          lang === 'en'
            ? 'Restore failed. Existing data was kept safe.'
            : 'रिस्टोर नहीं हो पाया। पुराना डेटा सुरक्षित है।',
      });
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-5">
      {/* Honest Local Storage Status Card */}
      <Card tone="paper" className="p-5 sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="flex h-11 w-11 items-center justify-center rounded-2xl border-3 border-ink bg-mint text-ink">
              <HardDrive className="h-5 w-5" strokeWidth={2.5} />
            </span>
            <div>
              <h2 className="font-display text-xl font-extrabold text-forest-dark">
                {lang === 'en' ? 'Offline Local Storage' : 'लोकल ऑफ़लाइन स्टोरेज'}
              </h2>
              <p className="text-xs font-bold text-ink/70">
                {syncMode === 'local-only'
                  ? lang === 'en'
                    ? 'Saved on this device only (IndexedDB • no cloud sync yet)'
                    : 'सिर्फ़ इस डिवाइस पर सेव है (IndexedDB • क्लाउड सिंक अभी नहीं)'
                  : 'Cloud sync enabled'}
              </p>
            </div>
          </div>
          <Badge tone="mustard">
            <Database className="h-3.5 w-3.5" /> Local Only
          </Badge>
        </div>

        <div className="mt-4 grid grid-cols-3 gap-2.5 text-center">
          <div className="rounded-2xl border-2 border-ink bg-cream p-3">
            <p className="font-display text-2xl font-extrabold tabular-nums">{productCount}</p>
            <p className="text-[11px] font-extrabold text-ink/70">
              {lang === 'en' ? 'Products' : 'सामान'}
            </p>
          </div>
          <div className="rounded-2xl border-2 border-ink bg-cream p-3">
            <p className="font-display text-2xl font-extrabold tabular-nums">{salesCount}</p>
            <p className="text-[11px] font-extrabold text-ink/70">
              {lang === 'en' ? 'Sales' : 'बिक्री'}
            </p>
          </div>
          <div className="rounded-2xl border-2 border-ink bg-cream p-3">
            <p className="font-display text-2xl font-extrabold tabular-nums">{movementCount}</p>
            <p className="text-[11px] font-extrabold text-ink/70">
              {lang === 'en' ? 'Movements' : 'बदलाव'}
            </p>
          </div>
        </div>
      </Card>

      {/* JSON Backup & Restore Card */}
      <Card tone="paper" className="p-5 sm:p-6">
        <h2 className="font-display text-xl font-extrabold text-forest-dark">
          {lang === 'en' ? 'Backup & Restore (JSON)' : 'बैकअप और रिस्टोर (JSON)'}
        </h2>
        <p className="mt-1 text-sm font-semibold text-ink/75">
          {lang === 'en'
            ? 'Keep a safe copy of all products, sales, and stock history before changing phones.'
            : 'फ़ोन बदलने से पहले अपने पूरे स्टॉक और बिक्री का सुरक्षित बैकअप रखें।'}
        </p>

        <div className="mt-4 flex flex-wrap gap-3">
          <Button
            variant="forest"
            size="md"
            disabled={busy}
            onClick={() => void handleExport()}
          >
            <Download className="h-4 w-4" />
            {lang === 'en' ? 'Export JSON Backup' : 'JSON बैकअप डाउनलोड करें'}
          </Button>

          <Button
            variant="primary"
            size="md"
            disabled={busy}
            onClick={() => fileRef.current?.click()}
          >
            <Upload className="h-4 w-4" />
            {lang === 'en' ? 'Import JSON Backup' : 'JSON बैकअप रिस्टोर करें'}
          </Button>

          <input
            ref={fileRef}
            type="file"
            accept=".json,application/json"
            className="hidden"
            onChange={(e) => void handleFileChange(e)}
          />
        </div>

        {/* Restore Preview & Confirmation */}
        {pendingBackup && (
          <div className="mt-4 rounded-2xl border-3 border-ink bg-mustard p-4">
            <p className="font-display text-sm font-extrabold text-ink">
              {lang === 'en' ? 'Ready to restore backup:' : 'रिस्टोर करने के लिए तैयार:'}
            </p>
            <p className="mt-1 text-xs font-bold text-ink/80">
              {pendingBackup.data.products.length} products • {pendingBackup.data.sales.length}{' '}
              sales • {pendingBackup.data.movements.length} movements
            </p>
            <p className="mt-1 text-[11px] font-bold text-ink/70">
              {lang === 'en'
                ? 'This will replace current device data.'
                : 'यह मौजूदा डिवाइस डेटा की जगह ले लेगा।'}
            </p>
            <div className="mt-3 flex gap-2">
              <Button variant="forest" size="sm" onClick={() => void confirmRestore()}>
                {lang === 'en' ? 'Confirm Restore' : 'रिस्टोर पक्का करें'}
              </Button>
              <Button variant="secondary" size="sm" onClick={() => setPendingBackup(null)}>
                {lang === 'en' ? 'Cancel' : 'रद्द करें'}
              </Button>
            </div>
          </div>
        )}

        {message && (
          <div
            className={`mt-4 flex items-center gap-2 rounded-2xl border-2 border-ink px-4 py-2.5 text-sm font-bold ${
              message.type === 'ok' ? 'bg-mint text-ink' : 'bg-red-100 text-red-800'
            }`}
          >
            {message.type === 'ok' ? (
              <CheckCircle2 className="h-4 w-4 shrink-0" />
            ) : (
              <AlertCircle className="h-4 w-4 shrink-0" />
            )}
            <span>{message.text}</span>
          </div>
        )}
      </Card>

      {/* PWA Install Card */}
      {(canInstall || installed) && (
        <Card tone="mint" className="p-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <span className="flex h-11 w-11 items-center justify-center rounded-2xl border-3 border-ink bg-paper text-forest-dark">
                <Smartphone className="h-5 w-5" strokeWidth={2.5} />
              </span>
              <div>
                <h3 className="font-display text-lg font-extrabold text-ink">
                  {installed
                    ? lang === 'en'
                      ? 'REFILLO App Installed!'
                      : 'REFILLO ऐप इंस्टॉल हो गया!'
                    : lang === 'en'
                      ? 'Install REFILLO on This Device'
                      : 'REFILLO ऐप इंस्टॉल करें'}
                </h3>
                <p className="text-xs font-bold text-ink/75">
                  {lang === 'en'
                    ? 'Works full-screen offline like a real mobile app.'
                    : 'असली मोबाइल ऐप की तरह बिना इंटरनेट के चलता है।'}
                </p>
              </div>
            </div>

            {canInstall && !installed && (
              <Button variant="forest" size="sm" onClick={() => void installApp()}>
                {lang === 'en' ? 'Install App' : 'इंस्टॉल करें'}
              </Button>
            )}
          </div>
        </Card>
      )}
    </div>
  );
}
