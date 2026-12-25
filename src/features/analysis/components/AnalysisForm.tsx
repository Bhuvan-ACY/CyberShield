import React, { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useAnalysis } from '../context/AnalysisContext';
import { SAMPLE_SCENARIOS } from '../hooks/useSampleLoader';
import { Button } from '@/components/ui/Button';
import { Textarea } from '@/components/ui/Textarea';
import { Input } from '@/components/ui/Input';
import { Tabs, TabItem } from '@/components/ui/Tabs';
import { Card } from '@/components/ui/Card';
import { Alert } from '@/components/ui/Alert';
import { AppMetadataPayload, QrPayload } from '@/engine/types';
import { decodeQrCodeImage } from '@/engine';
import {
  MessageSquare,
  Link as LinkIcon,
  Smartphone,
  Shield,
  ShieldCheck,
  Sparkles,
  Lock,
  QrCode,
  UploadCloud,
  CheckCircle2,
  AlertTriangle,
  Trash2,
  Globe,
  SearchCheck,
} from 'lucide-react';

const COMMON_PERMISSIONS = [
  { id: 'BIND_ACCESSIBILITY_SERVICE', label: 'Accessibility Service (BIND_ACCESSIBILITY_SERVICE)', highRisk: true },
  { id: 'READ_SMS', label: 'Read SMS / OTP Messages (READ_SMS)', highRisk: true },
  { id: 'RECEIVE_SMS', label: 'Receive SMS (RECEIVE_SMS)', highRisk: true },
  { id: 'SYSTEM_ALERT_WINDOW', label: 'Display Over Other Apps (SYSTEM_ALERT_WINDOW)', highRisk: true },
  { id: 'BIND_DEVICE_ADMIN', label: 'Device Administrator Access (BIND_DEVICE_ADMIN)', highRisk: true },
  { id: 'READ_CONTACTS', label: 'Read Contacts (READ_CONTACTS)', highRisk: false },
  { id: 'CAMERA', label: 'Camera Access (CAMERA)', highRisk: false },
  { id: 'RECORD_AUDIO', label: 'Microphone / Record Audio (RECORD_AUDIO)', highRisk: false },
  { id: 'INTERNET', label: 'Standard Internet Access (INTERNET)', highRisk: false },
];

export const AnalysisForm: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { analyze, inspectWebsiteForUrl, clearWebsitePreview, lastRequest, isAnalyzing, isInspectingWebsite } = useAnalysis();

  const initialTab = new URLSearchParams(location.search).get('tab') === 'url' ? 'url' : 'message';
  const [activeTab, setActiveTab] = useState<string>(initialTab);
  const [websiteConsent, setWebsiteConsent] = useState<boolean>(false);

  // Form states
  const [messageText, setMessageText] = useState<string>('');
  const [urlInput, setUrlInput] = useState<string>(
    initialTab === 'url' && lastRequest?.type === 'url' ? lastRequest.url || '' : ''
  );
  const [appName, setAppName] = useState<string>('');
  const [packageId, setPackageId] = useState<string>('');
  const [installationSource, setInstallationSource] = useState<AppMetadataPayload['installationSource']>('Google Play Store');
  const [selectedPermissions, setSelectedPermissions] = useState<string[]>([]);
  const [claimedPublisher, setClaimedPublisher] = useState<string>('');

  // QR Decoder states
  const [qrPayload, setQrPayload] = useState<QrPayload | null>(null);
  const [qrFileName, setQrFileName] = useState<string | null>(null);
  const [isDecodingQr, setIsDecodingQr] = useState<boolean>(false);
  const [qrDecodeError, setQrDecodeError] = useState<string | null>(null);

  const [validationError, setValidationError] = useState<string | null>(null);

  const tabs: TabItem[] = [
    { id: 'message', label: 'Message / SMS / Email', icon: <MessageSquare className="h-4 w-4" /> },
    { id: 'url', label: 'Standalone URL Inspection', icon: <LinkIcon className="h-4 w-4" /> },
    { id: 'qr', label: 'QR Code (Quishing)', icon: <QrCode className="h-4 w-4" /> },
    { id: 'app', label: 'Mobile App Permissions', icon: <Smartphone className="h-4 w-4" /> },
  ];

  const handleSelectSample = (scenarioId: string) => {
    const scenario = SAMPLE_SCENARIOS.find((s) => s.id === scenarioId);
    if (!scenario) return;

    setValidationError(null);
    setActiveTab(scenario.category);

    if (scenario.payload.messageText) {
      setMessageText(scenario.payload.messageText);
    }
    if (scenario.payload.url) {
      setUrlInput(scenario.payload.url);
    }
    if (scenario.payload.qrPayload) {
      setQrPayload(scenario.payload.qrPayload);
      setQrFileName('sample-scam-payload.qr');
      setQrDecodeError(null);
    }
    if (scenario.payload.appMetadata) {
      setAppName(scenario.payload.appMetadata.appName);
      setPackageId(scenario.payload.appMetadata.packageId || '');
      setInstallationSource(scenario.payload.appMetadata.installationSource);
      setSelectedPermissions(scenario.payload.appMetadata.permissions);
      setClaimedPublisher(scenario.payload.appMetadata.claimedPublisher || '');
    }
  };

  const handleTogglePermission = (permId: string) => {
    setSelectedPermissions((prev) =>
      prev.includes(permId) ? prev.filter((p) => p !== permId) : [...prev, permId]
    );
  };

  const handleQrFileSelected = async (file: File) => {
    setValidationError(null);
    setQrDecodeError(null);
    setIsDecodingQr(true);
    setQrFileName(file.name);

    try {
      const decoded = await decodeQrCodeImage(file);
      if (!decoded.success || !decoded.rawContent) {
        throw new Error(decoded.error || 'Unable to decode a QR code pattern from the selected image file.');
      }
      setQrPayload({
        rawContent: decoded.rawContent,
        isUrl: decoded.isUrl,
        detectedType: decoded.detectedType,
      });
    } catch (err: unknown) {
      setQrPayload(null);
      setQrDecodeError(err instanceof Error ? err.message : 'Unable to decode a QR code pattern from the selected image file.');
    } finally {
      setIsDecodingQr(false);
    }
  };

  const handleClearQr = () => {
    setQrPayload(null);
    setQrFileName(null);
    setQrDecodeError(null);
  };

  const handlePassiveUrlAnalyze = () => {
    setValidationError(null);
    const trimmed = urlInput.trim();
    if (!trimmed) {
      setValidationError('Please enter a URL to inspect.');
      return;
    }
    analyze({
      type: 'url',
      url: trimmed,
    });
    navigate('/app/analyze/results');
  };

  const handleExplicitWebsiteInspect = (requireCheckboxConsent: boolean) => {
    setValidationError(null);
    const trimmed = urlInput.trim();
    if (!trimmed) {
      setValidationError('Please enter a URL to inspect.');
      return;
    }
    if (requireCheckboxConsent && !websiteConsent) {
      setValidationError(
        'Please confirm explicit consent below before running Complete URL Assessment with remote website retrieval, or use "ANALYZE URL" for passive local parsing.'
      );
      return;
    }
    void inspectWebsiteForUrl(trimmed);
    navigate('/app/analyze/results');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setValidationError(null);

    if (activeTab === 'message') {
      const trimmed = messageText.trim();
      if (!trimmed) {
        setValidationError('Please enter or paste message content to evaluate.');
        return;
      }
      if (trimmed.length > 5000) {
        setValidationError('Message exceeds maximum 5,000 characters limit.');
        return;
      }
      analyze({
        type: 'message',
        messageText: trimmed,
      });
    } else if (activeTab === 'url') {
      handlePassiveUrlAnalyze();
      return;
    } else if (activeTab === 'qr') {
      if (!qrPayload) {
        setValidationError('Please upload or select an image containing a valid QR code to inspect.');
        return;
      }
      analyze({
        type: 'qr',
        qrPayload,
      });
    } else if (activeTab === 'app') {
      const trimmedName = appName.trim();
      if (!trimmedName) {
        setValidationError('Please enter an application name.');
        return;
      }
      analyze({
        type: 'app',
        appMetadata: {
          appName: trimmedName,
          packageId: packageId.trim() || undefined,
          installationSource,
          permissions: selectedPermissions,
          claimedPublisher: claimedPublisher.trim() || undefined,
        },
      });
    }

    navigate('/app/analyze/results');
  };

  const handleClear = () => {
    setMessageText('');
    setUrlInput('');
    setWebsiteConsent(false);
    setAppName('');
    setPackageId('');
    setInstallationSource('Google Play Store');
    setSelectedPermissions([]);
    setClaimedPublisher('');
    handleClearQr();
    setValidationError(null);
  };

  return (
    <Card className="max-w-5xl mx-auto border-outline-variant bg-surface-container">
      {/* Sample Scenarios Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pb-4 mb-4 border-b border-outline-variant">
        <div className="flex items-center gap-2 text-xs font-mono text-primary font-medium">
          <Sparkles className="h-4 w-4 text-primary-container" />
          <span>Load Realistic Incident Scenario:</span>
        </div>

        <select
          onChange={(e) => {
            if (e.target.value) handleSelectSample(e.target.value);
          }}
          defaultValue=""
          className="w-full sm:w-auto min-h-[38px] text-xs font-mono bg-surface-container-lowest border border-outline-variant rounded-none px-3 py-1.5 text-on-surface focus:outline-none focus:ring-1 focus:ring-vermilion focus:border-vermilion"
        >
          <option value="" disabled>
            Select a sample incident...
          </option>
          {SAMPLE_SCENARIOS.map((scenario) => (
            <option key={scenario.id} value={scenario.id}>
              {scenario.name}
            </option>
          ))}
        </select>
      </div>

      <Tabs items={tabs} activeTab={activeTab} onChange={(id) => { setActiveTab(id); setValidationError(null); }} className="mb-6" />

      {validationError && (
        <Alert variant="error" title="Validation Notice" className="mb-4">
          {validationError}
        </Alert>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Tab 1: Message Text */}
        {activeTab === 'message' && (
          <div className="space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1.5">
              <label htmlFor="message-input" className="font-mono text-xs font-semibold text-on-surface uppercase tracking-wider">
                Paste SMS, WhatsApp, or Email Text
              </label>
              <div className="flex items-center justify-between sm:justify-end gap-3">
                {messageText.trim().length > 0 && messageText.length <= 5000 && (
                  <div className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded text-xs font-mono border border-primary-container/40 bg-surface-container-low text-primary-container">
                    <ShieldCheck className="h-3.5 w-3.5" />
                    <span>Input Validated</span>
                  </div>
                )}
                <span className={`text-xs font-mono ${messageText.length > 5000 ? 'text-error font-bold' : 'text-on-surface-variant'}`}>
                  {messageText.length} / 5,000 characters
                </span>
              </div>
            </div>

            <div className="relative">
              <Textarea
                id="message-input"
                value={messageText}
                onChange={(e) => setMessageText(e.target.value)}
                className="font-sans text-base min-h-[140px]"
                aria-label="Input validation"
              />
              {!messageText && (
                <div className="pointer-events-none absolute inset-0 flex items-center justify-center gap-3 text-on-surface-variant select-none">
                  <ShieldCheck className="h-6 w-6 text-primary-container shrink-0" />
                  <span className="font-mono text-base font-medium text-on-surface-variant tracking-wide">Input validation</span>
                </div>
              )}
            </div>

            <div className="flex items-center gap-2 text-xs sm:text-sm text-on-surface-variant">
              <Lock className="h-4 w-4 text-primary shrink-0" />
              <span>Analyzed locally in memory; never saved or sent to servers.</span>
            </div>
          </div>
        )}

        {/* Tab 2: Standalone URL */}
        {activeTab === 'url' && (
          <div className="space-y-4">
            <label htmlFor="url-input" className="font-mono text-xs font-semibold text-on-surface uppercase tracking-wider block">
              Enter Web Link or Domain to Inspect
            </label>

            <Input
              id="url-input"
              type="text"
              value={urlInput}
              onChange={(e) => {
                setUrlInput(e.target.value);
                clearWebsitePreview();
              }}
              placeholder="Paste the link"
            />

            <Alert variant="info" title="Passive Analysis & Controlled Website Inspection Notice">
              URL analysis runs offline. Website inspection is optional and previews extracted text only.
            </Alert>

            {/* Two Distinct Analysis Actions */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5 pt-1">
              <div className="p-4 rounded-lg border border-outline-variant bg-surface-container-low flex flex-col justify-between space-y-3">
                <div className="space-y-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-mono font-bold uppercase tracking-wider text-text-primary">
                      Layer 1 — Zero-Network
                    </span>
                    <span className="code-chip text-3xs">PASSIVE ONLY</span>
                  </div>
                  <p className="text-body-sm text-on-surface-variant leading-relaxed">
                    Check URL structure offline.
                  </p>
                </div>

                <Button
                  type="button"
                  variant="primary"
                  size="md"
                  onClick={handlePassiveUrlAnalyze}
                  isLoading={isAnalyzing}
                  className="w-full min-h-[44px]"
                >
                  <Shield className="h-4 w-4" />
                  ANALYZE URL
                </Button>
              </div>

              <div className="p-4 rounded-lg border border-outline-variant bg-surface-container-low flex flex-col justify-between space-y-3">
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-mono font-bold uppercase tracking-wider text-text-primary">
                      Layer 2 — Static Snapshot
                    </span>
                    <span className="code-chip text-3xs">EXPLICIT ACTION</span>
                  </div>
                  <p className="text-body-sm text-on-surface-variant leading-relaxed">
                    Fetch and scan public page text.
                  </p>
                  <p className="text-2xs text-on-surface bg-surface-container border border-outline-variant rounded-none px-2.5 py-1.5 leading-snug">
                    Fetches static HTML only; never runs scripts or submits forms.
                  </p>
                </div>

                <Button
                  type="button"
                  variant="outline"
                  size="md"
                  disabled={isInspectingWebsite}
                  onClick={() => handleExplicitWebsiteInspect(false)}
                  isLoading={isInspectingWebsite}
                  className="w-full min-h-[44px]"
                >
                  <Globe className="h-4 w-4" />
                  {isInspectingWebsite ? 'Inspecting website…' : 'INSPECT WEBSITE'}
                </Button>
              </div>
            </div>

            {/* Combined Two-Layer Assessment Workflow */}
            <div className="p-4 rounded-lg border border-outline-variant bg-surface-container-lowest space-y-3">
              <label
                htmlFor="url-complete-consent"
                className="flex items-start gap-2.5 text-body-sm text-on-surface cursor-pointer select-none leading-relaxed"
              >
                <input
                  id="url-complete-consent"
                  type="checkbox"
                  checked={websiteConsent}
                  onChange={(e) => setWebsiteConsent(e.target.checked)}
                  className="mt-1 shrink-0"
                />
                <span>
                  I consent to CyberShield performing passive URL checks and fetching static HTML safely.
                </span>
              </label>

              <Button
                type="button"
                variant="secondary"
                size="md"
                disabled={isInspectingWebsite}
                onClick={() => handleExplicitWebsiteInspect(true)}
                isLoading={isInspectingWebsite}
                className="w-full min-h-[44px]"
              >
                <SearchCheck className="h-4 w-4" />
                {isInspectingWebsite ? 'Inspecting website…' : 'Run Complete URL Assessment'}
              </Button>
            </div>
          </div>
        )}

        {/* Tab 3: QR Code (Quishing) Local Decoder */}
        {activeTab === 'qr' && (
          <div className="space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1">
              <label className="text-xs font-semibold text-ink-primary uppercase tracking-wider block">
                Upload Suspicious QR Code Image (Quishing Analysis)
              </label>
              <span className="text-xs text-ink-muted">PNG, JPG, WebP (Max 10MB)</span>
            </div>

            {!qrPayload ? (
              <div
                onDragOver={(e) => e.preventDefault()}
                onDrop={(e) => {
                  e.preventDefault();
                  if (e.dataTransfer.files && e.dataTransfer.files[0]) {
                    handleQrFileSelected(e.dataTransfer.files[0]);
                  }
                }}
                className={`border-2 border-dashed rounded-xl p-8 text-center transition-colors ${
                  isDecodingQr
                    ? 'border-primary-container bg-surface-container-low'
                    : 'border-outline-variant hover:border-primary-container bg-surface-container-lowest'
                }`}
              >
                <div className="flex flex-col items-center justify-center gap-3">
                  <div className="p-3 bg-surface-container rounded border border-outline-variant text-primary-container">
                    <UploadCloud className="h-6 w-6" />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-ink-primary">
                      Drag & drop a QR code screenshot or poster image here
                    </p>
                    <p className="text-xs text-ink-muted mt-1">
                      Screenshots from WhatsApp, email attachments, parking meters, or parcel stickers
                    </p>
                  </div>

                  <label className="mt-2 inline-flex items-center justify-center px-4 py-2 rounded-none text-xs font-mono font-medium uppercase tracking-[0.12em] bg-primary text-on-primary border border-primary hover:bg-vermilion hover:border-vermilion hover:shadow-hover-glow hover:-translate-y-[2px] active:translate-y-0 cursor-pointer transition-all duration-[180ms] ease-tessel">
                    <input
                      type="file"
                      accept="image/png,image/jpeg,image/webp,image/jpg"
                      onChange={(e) => {
                        if (e.target.files && e.target.files[0]) {
                          handleQrFileSelected(e.target.files[0]);
                        }
                      }}
                      className="hidden"
                      disabled={isDecodingQr}
                    />
                    {isDecodingQr ? 'Decoding QR In Memory...' : 'Browse Image File'}
                  </label>
                </div>
              </div>
            ) : (
              <div className="border border-hairline rounded-xl p-4 bg-surface-1/30 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2 min-w-0">
                    <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                    <span className="text-sm font-semibold text-ink-primary">
                      Successfully Decoded QR Matrix
                    </span>
                    <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-surface-2 border border-hairline text-ink-primary uppercase">
                      {qrPayload.detectedType}
                    </span>
                  </div>

                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={handleClearQr}
                    className="text-xs text-ink-muted hover:text-error h-7 px-2"
                  >
                    <Trash2 className="h-3.5 w-3.5 mr-1" />
                    Remove
                  </Button>
                </div>

                <div className="p-3 bg-canvas rounded-lg border border-hairline">
                  <p className="text-xs text-ink-muted font-medium mb-1">
                    Decoded Payload Source: <span className="font-mono text-ink-primary">{qrFileName}</span>
                  </p>
                  <pre className="font-mono text-xs text-ink-primary break-all whitespace-pre-wrap select-all">
                    {qrPayload.rawContent}
                  </pre>
                </div>

                {qrPayload.detectedType === 'upi' ? (
                  <div className="p-2.5 rounded-lg bg-amber-500/10 border border-amber-500/30 text-amber-700 dark:text-amber-300 text-xs flex items-start gap-2">
                    <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" />
                    <div>
                      <strong>UPI Reverse Charge Warning:</strong> This QR code authorizes money to leave your account. Legitimate refunds, lottery prizes, or buyers NEVER require you to scan a QR code.
                    </div>
                  </div>
                ) : qrPayload.isUrl ? (
                  <div className="p-2.5 rounded-lg bg-surface-2 border border-hairline text-ink-secondary text-xs flex items-start gap-2">
                    <LinkIcon className="h-4 w-4 shrink-0 mt-0.5 text-ink-primary" />
                    <div>
                      The decoded URL will be statically evaluated for typosquatting, brand mimicry, and deceptive subdomains without executing any remote connection.
                    </div>
                  </div>
                ) : null}
              </div>
            )}

            {qrDecodeError && (
              <Alert variant="error" title="QR Decoding Unsuccessful">
                {qrDecodeError} Please ensure the uploaded image has a clean, uncropped, and readable QR code matrix.
              </Alert>
            )}

            <div className="flex items-center gap-2 text-xs text-ink-muted pt-1">
              <Lock className="h-3.5 w-3.5 text-emerald-600 shrink-0" />
              <span>
                Zero-Server Image Exposure: The image is rendered onto an offscreen HTML Canvas and decoded directly in your browser. Raw image pixels are never stored or transmitted over the network.
              </span>
            </div>
          </div>
        )}

        {/* Tab 4: Mobile App Metadata */}
        {activeTab === 'app' && (
          <div className="space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-semibold text-ink-primary uppercase tracking-wider block mb-1.5">
                  Application Name *
                </label>
                <Input
                  value={appName}
                  onChange={(e) => setAppName(e.target.value)}
                  placeholder="e.g. PM Electricity Subsidy or SBI QuickPay"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-ink-primary uppercase tracking-wider block mb-1.5">
                  Installation Source *
                </label>
                <select
                  value={installationSource}
                  onChange={(e) => setInstallationSource(e.target.value as AppMetadataPayload['installationSource'])}
                  className="w-full h-10 rounded-none border border-outline-variant bg-surface-container-lowest px-3 py-2 text-sm text-on-surface focus:outline-none focus:ring-1 focus:ring-vermilion focus:border-vermilion"
                >
                  <option value="Google Play Store">Google Play Store (Official)</option>
                  <option value="Apple App Store">Apple App Store (Official)</option>
                  <option value="Direct APK Download / Web">Direct APK Download / Web (Sideloaded)</option>
                  <option value="WhatsApp / Telegram Link">WhatsApp / Telegram Link (Untrusted)</option>
                  <option value="Unknown / Third-Party">Unknown / Third-Party Source</option>
                </select>
              </div>
            </div>

            <div>
              <label className="text-xs font-semibold text-ink-primary uppercase tracking-wider block mb-2">
                Requested Android Permissions
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 border border-outline-variant rounded-none p-3 bg-surface-container-lowest">
                {COMMON_PERMISSIONS.map((perm) => (
                  <label
                    key={perm.id}
                    className="flex items-start gap-2.5 p-2 text-xs text-on-surface hover:bg-surface-container rounded-none border border-transparent hover:border-outline-variant cursor-pointer select-none transition-colors duration-[180ms] ease-tessel"
                  >
                    <input
                      type="checkbox"
                      checked={selectedPermissions.includes(perm.id)}
                      onChange={() => handleTogglePermission(perm.id)}
                      className="mt-0.5 shrink-0"
                    />
                    <span className={perm.highRisk ? 'font-semibold text-text-primary' : 'text-on-surface-variant'}>
                      {perm.label}
                    </span>
                  </label>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Buttons */}
        <div className="flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-between gap-3 pt-4 border-t border-hairline">
          <Button type="button" variant="ghost" size="sm" onClick={handleClear} className="w-full sm:w-auto min-h-[44px]">
            Clear Form
          </Button>

          {activeTab !== 'url' && (
            <Button type="submit" variant="primary" size="md" isLoading={isAnalyzing} className="w-full sm:w-auto min-h-[44px]">
              <Shield className="h-4 w-4" />
              Analyze Threat Heuristics
            </Button>
          )}
        </div>
      </form>
    </Card>
  );
};
