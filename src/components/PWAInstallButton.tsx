import React, { useState } from 'react';
import { Download, Smartphone, WifiOff, Check } from 'lucide-react';
import { useOnlineStatus, usePWAInstall } from '../hooks/usePWAInstall';
import { BottomSheet } from './BottomSheet';

interface PWAInstallButtonProps {
  variant?: 'compact' | 'card';
}

export const PWAInstallButton: React.FC<PWAInstallButtonProps> = ({ variant = 'compact' }) => {
  const { isInstallable, isInstalled, isIOS, isAndroid, install } = usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);

  const handleClick = async () => {
    if (isInstallable) {
      await install();
    } else {
      setShowGuide(true);
    }
  };

  if (isInstalled && variant === 'compact') {
    return null;
  }

  if (variant === 'card') {
    return (
      <>
        <div className="flex flex-col gap-4 rounded-2xl border border-[#e3ebf2] bg-white p-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3.5">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#e6f7f5] text-[#0f766e]">
              {isInstalled ? <Check className="h-5 w-5" /> : <Smartphone className="h-5 w-5" />}
            </div>
            <div>
              <h3 className="text-sm font-bold text-[#0b1a2b]">
                {isInstalled ? 'Installed on this device' : 'Install MediRecord on Android'}
              </h3>
              <p className="mt-0.5 text-xs leading-relaxed text-[#5b7285]">
                {isInstalled
                  ? 'Running in standalone app mode with offline chart caching enabled.'
                  : 'Add MediRecord to your home screen for full-screen OPD access and offline chart drafting.'}
              </p>
            </div>
          </div>
          {!isInstalled && (
            <button
              type="button"
              onClick={handleClick}
              className="flex min-h-[44px] shrink-0 items-center justify-center gap-2 rounded-xl bg-[#0d9488] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#0f766e] whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0d9488]"
            >
              <Download className="h-4 w-4" />
              {isInstallable ? 'Install App' : isIOS ? 'Add to Home Screen' : 'Install Guide'}
            </button>
          )}
        </div>

        <InstallGuideSheet
          open={showGuide}
          onClose={() => setShowGuide(false)}
          isIOS={isIOS}
          isAndroid={isAndroid}
        />
      </>
    );
  }

  return (
    <>
      <button
        type="button"
        onClick={handleClick}
        className="flex min-h-[40px] items-center justify-center gap-1.5 rounded-xl bg-[#0d9488] px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#0f766e] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0d9488]"
      >
        <Download className="h-3.5 w-3.5" />
        <span>Install</span>
      </button>

      <InstallGuideSheet
        open={showGuide}
        onClose={() => setShowGuide(false)}
        isIOS={isIOS}
        isAndroid={isAndroid}
      />
    </>
  );
};

const InstallGuideSheet: React.FC<{
  open: boolean;
  onClose: () => void;
  isIOS: boolean;
  isAndroid: boolean;
}> = ({ open, onClose, isIOS, isAndroid }) => (
  <BottomSheet
    open={open}
    onClose={onClose}
    title={isIOS ? 'Install on iPhone or iPad' : 'Install on Android'}
    subtitle="Launch MediRecord directly from your home screen"
    footer={
      <button
        type="button"
        onClick={onClose}
        className="min-h-[44px] w-full rounded-xl bg-[#0d9488] text-sm font-semibold text-white hover:bg-[#0f766e]"
      >
        Done
      </button>
    }
  >
    <div className="space-y-4 text-sm text-[#2b4157]">
      {isIOS ? (
        <ol className="space-y-3 leading-relaxed">
          <li className="flex gap-3">
            <span className="font-mono text-xs font-semibold text-[#0f766e]">01</span>
            <span>Tap the <strong>Share</strong> icon in Safari&apos;s toolbar.</span>
          </li>
          <li className="flex gap-3">
            <span className="font-mono text-xs font-semibold text-[#0f766e]">02</span>
            <span>Scroll down and select <strong>Add to Home Screen</strong>.</span>
          </li>
          <li className="flex gap-3">
            <span className="font-mono text-xs font-semibold text-[#0f766e]">03</span>
            <span>Tap <strong>Add</strong> to open MediRecord in full-screen standalone mode.</span>
          </li>
        </ol>
      ) : (
        <ol className="space-y-3 leading-relaxed">
          <li className="flex gap-3">
            <span className="font-mono text-xs font-semibold text-[#0f766e]">01</span>
            <span>
              Open this page in <strong>{isAndroid ? 'Chrome on Android' : 'Chrome or Edge'}</strong>.
            </span>
          </li>
          <li className="flex gap-3">
            <span className="font-mono text-xs font-semibold text-[#0f766e]">02</span>
            <span>Tap the browser menu (⋮) in the top right corner.</span>
          </li>
          <li className="flex gap-3">
            <span className="font-mono text-xs font-semibold text-[#0f766e]">03</span>
            <span>Select <strong>Install app</strong> or <strong>Add to Home screen</strong>.</span>
          </li>
        </ol>
      )}
      <p className="rounded-xl bg-[#f5f8fb] p-3 text-xs text-[#5b7285]">
        Once installed, patient charts and clinical notes remain readable and editable offline and stay cached locally on this device.
      </p>
    </div>
  </BottomSheet>
);

export const OfflineIndicator: React.FC = () => {
  const isOnline = useOnlineStatus();
  if (isOnline) return null;

  return (
    <div
      role="status"
      className="fixed bottom-20 left-4 right-4 z-40 flex items-center gap-2.5 rounded-xl border border-[#f2d08b] bg-[#fff8e6] px-4 py-2.5 text-xs font-semibold text-[#7a4f0a] shadow-md lg:bottom-5 lg:left-auto lg:right-5 lg:w-auto"
    >
      <WifiOff className="h-4 w-4 shrink-0" />
      <span>Offline mode — Using cached patient charts locally.</span>
    </div>
  );
};
