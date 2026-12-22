import { useEffect, useRef, useState } from 'react';
import {
  Camera,
  ImagePlus,
  Loader2,
  RefreshCw,
  ScanSearch,
  Smartphone,
  Trash2,
  UploadCloud,
} from 'lucide-react';
import { CameraModal } from '../components/CameraModal';
import { EcoSavingsCalculator } from '../components/EcoSavingsCalculator';
import { ImpactReceipt } from '../components/ImpactReceipt';
import { StatusBanner } from '../components/StatusBanner';
import { useWallet } from '../context/WalletContext';
import {
  analyzeClothingImage,
  extractApiErrorMessage,
  previewEcoScore,
  submitEcoScore,
} from '../services/api';
import { formatBytes, validateClientImageFile } from '../utils/formatters';

export function ScannerPage() {
  const { health, carbonConfig, updateWalletSnapshot } = useWallet();
  const fileInputRef = useRef(null);
  const cameraInputRef = useRef(null);

  const [selectedFile, setSelectedFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [dragActive, setDragActive] = useState(false);
  const [cameraModalOpen, setCameraModalOpen] = useState(false);

  const [fileError, setFileError] = useState(null);
  const [analyzing, setAnalyzing] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);

  const [scanResult, setScanResult] = useState(null);
  const [items, setItems] = useState([]);
  const [selectedAction, setSelectedAction] = useState('');
  const [scorePreview, setScorePreview] = useState(null);

  const [submittingScore, setSubmittingScore] = useState(false);
  const [scoreResult, setScoreResult] = useState(null);
  const [scoreError, setScoreError] = useState(null);

  useEffect(() => {
    if (!scanResult || items.length === 0 || scoreResult) {
      return undefined;
    }

    let cancelled = false;
    async function refreshPreview() {
      try {
        const preview = await previewEcoScore({
          scanId: scanResult.scanId,
          selectedAction: selectedAction || undefined,
          items: items.map((item) => ({
            id: item.id,
            name: item.name,
            category: item.category,
            description: item.description,
            confidence: item.confidence,
            material: item.material,
          })),
        });
        if (!cancelled) {
          setScorePreview(preview);
        }
      } catch (err) {
        if (!cancelled) {
          setScoreError(extractApiErrorMessage(err, 'Unable to preview carbon calculation.'));
        }
      }
    }

    refreshPreview();
    return () => {
      cancelled = true;
    };
  }, [scanResult, items, selectedAction, scoreResult]);

  useEffect(() => {
    if (!selectedFile) {
      setPreviewUrl(null);
      return undefined;
    }
    const objectUrl = URL.createObjectURL(selectedFile);
    setPreviewUrl(objectUrl);
    return () => {
      URL.revokeObjectURL(objectUrl);
    };
  }, [selectedFile]);

  function handleIncomingFile(file) {
    setFileError(null);
    setScoreError(null);
    if (!file) {
      return;
    }
    const validationError = validateClientImageFile(file);
    if (validationError) {
      setFileError(validationError);
      return;
    }

    // Selecting a new image clears previous scan results cleanly
    setSelectedFile(file);
    setScanResult(null);
    setItems([]);
    setSelectedAction('');
    setScorePreview(null);
    setScoreResult(null);
    setUploadProgress(0);
  }

  function handleClearImage() {
    setSelectedFile(null);
    setFileError(null);
    setScanResult(null);
    setItems([]);
    setSelectedAction('');
    setScorePreview(null);
    setScoreResult(null);
    setScoreError(null);
    setUploadProgress(0);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
    if (cameraInputRef.current) {
      cameraInputRef.current.value = '';
    }
  }

  function handleDragOver(e) {
    e.preventDefault();
    e.stopPropagation();
    if (!analyzing) {
      setDragActive(true);
    }
  }

  function handleDragLeave(e) {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
  }

  function handleDrop(e) {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (analyzing) {
      return;
    }
    const droppedFile = e.dataTransfer?.files?.[0];
    handleIncomingFile(droppedFile);
  }

  async function handleAnalyzeSubmit() {
    if (!selectedFile || analyzing) {
      return;
    }

    setFileError(null);
    setScoreError(null);
    setAnalyzing(true);
    setUploadProgress(0);

    try {
      const response = await analyzeClothingImage(selectedFile, (pct) => {
        setUploadProgress(pct);
      });
      setScanResult(response);
      setItems(response.items || []);
      setSelectedAction('');
      setScoreResult(null);
    } catch (err) {
      setFileError(extractApiErrorMessage(err, 'Failed to analyze clothing image.'));
    } finally {
      setAnalyzing(false);
    }
  }

  function handleUpdateItem(itemId, updates) {
    if (scoreResult) {
      return;
    }
    const categories = scanResult?.availableCategories || carbonConfig.categories;
    setItems((prev) =>
      prev.map((item) => {
        if (item.id !== itemId) {
          return item;
        }
        const nextItem = { ...item, ...updates };
        if (updates.category) {
          const matchedFactor = categories.find((cat) => cat.category === updates.category);
          if (matchedFactor) {
            nextItem.categoryLabel = matchedFactor.label;
            nextItem.carbonKg = matchedFactor.carbonKg;
            nextItem.factorSource = matchedFactor.source;
            nextItem.referenceNote = matchedFactor.referenceNote;
          }
        }
        return nextItem;
      })
    );
  }

  function handleAddItem({ category, name }) {
    if (scoreResult) {
      return;
    }
    const categories = scanResult?.availableCategories || carbonConfig.categories;
    const matchedFactor = categories.find((cat) => cat.category === category);
    if (!matchedFactor) {
      return;
    }

    const newItem = {
      id: `manual-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      name: name || matchedFactor.label,
      category: matchedFactor.category,
      categoryLabel: matchedFactor.label,
      description: 'Added manually on Impact Receipt.',
      confidence: 100,
      material: null,
      carbonKg: matchedFactor.carbonKg,
      factorSource: matchedFactor.source,
      referenceNote: matchedFactor.referenceNote,
    };

    setItems((prev) => [...prev, newItem]);
  }

  function handleRemoveItem(itemId) {
    if (scoreResult || items.length <= 1) {
      return;
    }
    setItems((prev) => prev.filter((item) => item.id !== itemId));
  }

  async function handleSubmitEcoScore() {
    if (!scanResult || !selectedAction || submittingScore || scoreResult) {
      return;
    }
    setSubmittingScore(true);
    setScoreError(null);

    try {
      const result = await submitEcoScore({
        scanId: scanResult.scanId,
        selectedAction,
        items: items.map((item) => ({
          id: item.id,
          name: item.name,
          category: item.category,
          description: item.description,
          confidence: item.confidence,
          material: item.material,
        })),
      });

      setScoreResult(result);
      if (result.items) {
        setItems(result.items);
      }
      if (result.wallet) {
        updateWalletSnapshot(result.wallet);
      }
    } catch (err) {
      setScoreError(extractApiErrorMessage(err, 'Could not calculate eco-score.'));
    } finally {
      setSubmittingScore(false);
    }
  }

  const availableCategories = scanResult?.availableCategories || carbonConfig.categories;
  const actions = scanResult?.sustainabilityActions || carbonConfig.actions;
  const totalFootprintKg =
    scoreResult?.totalFootprintKg ??
    scorePreview?.totalFootprintKg ??
    scanResult?.totalFootprintKg ??
    0;

  return (
    <div className="space-y-8">
      <div className="space-y-2">
        <p className="text-xs font-semibold uppercase tracking-wider text-sage-600">
          Clothing Carbon Scanner
        </p>
        <h1 className="font-serif text-3xl text-charcoal-900">
          Scan a garment to estimate its carbon footprint
        </h1>
        <p className="max-w-2xl text-sm leading-relaxed text-charcoal-600">
          Upload or capture a photo of one or more garments. Images are held only in temporary
          server memory and are never saved permanently to disk.
        </p>
        <StatusBanner
          variant="info"
          title={
            health.recognitionMode === 'groq'
              ? 'Privacy Notice · Groq Vision Mode Active'
              : 'Privacy Notice · Demo Recognition Mode Active'
          }
        >
          {health.recognitionMode === 'groq'
            ? 'Your uploaded image is sent to Groqs hosted Qwen vision model for garment recognition. EcoScan does not permanently store the original image on its own server. Processing is subject to Groqs service and data-use terms.': 'In Demo Recognition mode, your uploaded image is validated in server memory and discarded after analysis. It is not sent to an external AI provider.'}
        </StatusBanner>
      </div>

      {/* Step 1: Upload / Camera Card */}
      <section className="rounded-2xl border border-cream-300 bg-cream-50 p-6 shadow-card">
        <div className="flex flex-wrap items-center justify-between gap-2 pb-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-sage-600">
              Step 1 · Image Input
            </p>
            <h2 className="text-lg font-semibold text-charcoal-900">
              Upload or Capture Garment Photo
            </h2>
          </div>
          <span className="rounded-full border border-cream-300 bg-cream-100 px-3 py-1 text-xs font-medium text-charcoal-600">
            JPG, JPEG, PNG, WEBP · Max 5 MB
          </span>
        </div>

        {/* Hidden inputs */}
        <input
          ref={fileInputRef}
          type="file"
          accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
          className="sr-only"
          onChange={(e) => handleIncomingFile(e.target.files?.[0])}
        />
        <input
          ref={cameraInputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          capture="environment"
          className="sr-only"
          onChange={(e) => handleIncomingFile(e.target.files?.[0])}
        />

        {!selectedFile ? (
          <div
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
            className={`rounded-2xl border-2 border-dashed p-8 text-center transition ${
              dragActive
                ? 'border-forest-700 bg-forest-50'
                : 'border-sage-400/60 bg-cream-100/70 hover:border-forest-600'
            }`}
          >
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-sage-100 text-forest-700">
              <UploadCloud className="h-6 w-6" />
            </div>
            <p className="mt-4 text-base font-semibold text-charcoal-900">
              Drag and drop a clothing photo here
            </p>
            <p className="mt-1 text-sm text-charcoal-600">
              Works with single garments or full outfits laid flat, hung, or worn.
            </p>

            <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex items-center gap-2 rounded-xl bg-forest-700 px-5 py-2.5 text-sm font-semibold text-cream-50 transition hover:bg-forest-800"
              >
                <ImagePlus className="h-4 w-4 text-citrus-200" />
                Choose Image File
              </button>

              <button
                type="button"
                onClick={() => setCameraModalOpen(true)}
                className="inline-flex items-center gap-2 rounded-xl border border-cream-300 bg-white px-4 py-2.5 text-sm font-semibold text-charcoal-900 transition hover:bg-cream-200"
              >
                <Camera className="h-4 w-4 text-forest-700" />
                Live Camera
              </button>

              <button
                type="button"
                onClick={() => cameraInputRef.current?.click()}
                className="inline-flex items-center gap-2 rounded-xl border border-cream-300 bg-white px-4 py-2.5 text-sm font-semibold text-charcoal-900 transition hover:bg-cream-200 sm:hidden"
              >
                <Smartphone className="h-4 w-4 text-forest-700" />
                Device Camera
              </button>
            </div>
          </div>
        ) : (
          <div className="grid gap-6 md:grid-cols-12 md:items-center">
            <div className="md:col-span-5">
              <div className="overflow-hidden rounded-xl border border-cream-300 bg-cream-200">
                {previewUrl && (
                  <img
                    src={previewUrl}
                    alt="Selected garment preview"
                    className="aspect-[4/3] w-full object-contain bg-cream-100"
                  />
                )}
              </div>
            </div>

            <div className="md:col-span-7 space-y-4">
              <div className="rounded-xl border border-cream-300 bg-cream-100 p-4">
                <p className="text-xs font-semibold uppercase tracking-wider text-sage-600">
                  Selected File
                </p>
                <p className="mt-1 truncate text-sm font-semibold text-charcoal-900">
                  {selectedFile.name}
                </p>
                <p className="mt-0.5 text-xs text-charcoal-600">
                  {selectedFile.type} · {formatBytes(selectedFile.size)}
                </p>
              </div>

              {analyzing && (
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-xs font-medium text-forest-800">
                    <span className="inline-flex items-center gap-2">
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      {uploadProgress < 100
                        ? `Uploading image (${uploadProgress}%)...`
                        : 'Identifying garments and applying reference factors...'}
                    </span>
                    <span className="tabular-nums">{uploadProgress}%</span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-cream-200">
                    <div
                      className="h-full rounded-full bg-forest-700 transition-all duration-200"
                      style={{ width: `${Math.max(uploadProgress, 12)}%` }}
                    />
                  </div>
                </div>
              )}

              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  disabled={analyzing}
                  onClick={handleAnalyzeSubmit}
                  className="inline-flex items-center gap-2 rounded-xl bg-forest-700 px-5 py-2.5 text-sm font-semibold text-cream-50 shadow-card transition hover:bg-forest-800 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {analyzing ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <ScanSearch className="h-4 w-4 text-citrus-200" />
                  )}
                  {analyzing
                    ? 'Analyzing Garments...'
                    : scanResult
                      ? 'Re-run Garment Analysis'
                      : 'Analyze Clothing'}
                </button>

                <button
                  type="button"
                  disabled={analyzing}
                  onClick={() => fileInputRef.current?.click()}
                  aria-label="Replace selected clothing image"
                  className="inline-flex items-center gap-2 rounded-xl border border-cream-300 bg-white px-4 py-2.5 text-sm font-medium text-charcoal-900 transition hover:bg-cream-200 disabled:opacity-50"
                >
                  <RefreshCw className="h-4 w-4" />
                  Replace Image
                </button>

                <button
                  type="button"
                  disabled={analyzing}
                  onClick={handleClearImage}
                  aria-label="Remove selected clothing image"
                  className="inline-flex items-center gap-2 rounded-xl px-3.5 py-2.5 text-sm font-medium text-red-700 transition hover:bg-red-50 disabled:opacity-50"
                >
                  <Trash2 className="h-4 w-4" />
                  Remove
                </button>
              </div>
            </div>
          </div>
        )}

        {fileError && (
          <StatusBanner variant="error" title="Upload validation error" className="mt-4">
            {fileError}
          </StatusBanner>
        )}
      </section>

      {/* Step 2 & Step 3: Impact Receipt + Eco-Savings Calculator */}
      {scanResult && items.length > 0 && (
        <div className="space-y-8">
          <ImpactReceipt
            scan={scanResult}
            items={items}
            totalFootprintKg={totalFootprintKg}
            previewUrl={previewUrl}
            availableCategories={availableCategories}
            locked={Boolean(scoreResult)}
            onUpdateItem={handleUpdateItem}
            onAddItem={handleAddItem}
            onRemoveItem={handleRemoveItem}
          />

          <EcoSavingsCalculator
            actions={actions}
            selectedAction={selectedAction}
            onSelectAction={setSelectedAction}
            scorePreview={scorePreview}
            pointsPerKgAvoided={carbonConfig.pointsPerKgAvoided || 10}
            submitting={submittingScore}
            scoreResult={scoreResult}
            submitError={scoreError}
            onSubmitScore={handleSubmitEcoScore}
            onResetScan={handleClearImage}
          />
        </div>
      )}

      <CameraModal
        isOpen={cameraModalOpen}
        onClose={() => setCameraModalOpen(false)}
        onCapture={handleIncomingFile}
      />
    </div>
  );
}
