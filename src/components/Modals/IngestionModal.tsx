import React, { useState } from 'react';
import { X, Upload } from 'lucide-react';
import {
  uploadSalesCsv,
  IngestionResult,
  MissingShowDefinition,
} from '../../services/ingestion/uploadSalesCsv';
import ShowOnboardingModal from './ShowOnboardingModal';

// Sub-components
import UploadStep from './Ingestion/parts/UploadStep';
import SuccessStep from './Ingestion/parts/SuccessStep';
import RecentActivityList from './Ingestion/parts/RecentActivityList';

interface IngestionModalProps {
  isOpen: boolean;
  onClose: () => void;
  onIngestionComplete?: () => void;
}

const IngestionModal: React.FC<IngestionModalProps> = ({
  isOpen,
  onClose,
  onIngestionComplete,
}) => {
  const [file, setFile] = useState<File | null>(null);
  const [status, setStatus] = useState<
    'idle' | 'uploading' | 'success' | 'error'
  >('idle');
  const [result, setResult] = useState<IngestionResult | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Onboarding State
  const [missingDefinitions, setMissingDefinitions] = useState<
    MissingShowDefinition[]
  >([]);
  const [isOnboardingOpen, setIsOnboardingOpen] = useState(false);

  // Reset state when modal closes
  const handleClose = () => {
    setFile(null);
    setStatus('idle');
    setResult(null);
    setErrorMsg(null);
    setMissingDefinitions([]);
    onClose();
  };

  const handleFileSelect = (selectedFile: File) => {
    setFile(selectedFile);
    setStatus('idle');
    setResult(null);
    setErrorMsg(null);
    setMissingDefinitions([]);
  };

  const handleUpload = async () => {
    if (!file) return;

    setStatus('uploading');
    setResult(null);
    setErrorMsg(null);
    setMissingDefinitions([]);

    try {
      const res = await uploadSalesCsv(file);
      setResult(res);
      setStatus('success');
      setFile(null);

      // Check for gaps
      if (res.missingDefinitions && res.missingDefinitions.length > 0) {
        setMissingDefinitions(res.missingDefinitions);
      }

      // Notify parent of data update regardless of gaps
      if (onIngestionComplete) {
        onIngestionComplete();
      }
    } catch (err: unknown) {
      console.error(err);
      setStatus('error');
      setErrorMsg((err as Error).message || 'An error occurred during ingestion.');
    }
  };

  const startOnboarding = () => {
    setIsOnboardingOpen(true);
  };

  const handleOnboardingComplete = () => {
    setIsOnboardingOpen(false);
    setMissingDefinitions([]); // Clear gaps
    if (onIngestionComplete) onIngestionComplete(); // Refresh again with new configs
  };

  if (isOnboardingOpen) {
    return (
      <ShowOnboardingModal
        isOpen={isOnboardingOpen}
        onClose={() => setIsOnboardingOpen(false)}
        missingItems={missingDefinitions}
        onComplete={handleOnboardingComplete}
      />
    );
  }

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        className="absolute inset-0 bg-slate-900/50 backdrop-blur-sm transition-opacity"
        onClick={handleClose}
      />

      <div className="relative bg-white rounded-xl shadow-2xl w-full max-w-md overflow-hidden animate-in fade-in zoom-in duration-200">
        <div className="px-6 py-4 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
          <h3 className="font-semibold text-slate-800 flex items-center gap-2">
            <Upload className="w-4 h-4 text-indigo-600" />
            Import Sales CSV
          </h3>
          <button
            onClick={handleClose}
            className="text-slate-400 hover:text-slate-600 transition-colors p-1 rounded-md hover:bg-slate-100"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-6">
          {status === 'success' && result ? (
            <SuccessStep
              result={result}
              missingDefinitions={missingDefinitions}
              onClose={handleClose}
              onStartOnboarding={startOnboarding}
            />
          ) : (
            <>
              <UploadStep
                file={file}
                status={
                  status === 'uploading'
                    ? 'uploading'
                    : status === 'error'
                      ? 'error'
                      : 'idle'
                }
                errorMsg={errorMsg}
                onFileSelect={handleFileSelect}
                onUpload={handleUpload}
              />
              <RecentActivityList />
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default IngestionModal;
