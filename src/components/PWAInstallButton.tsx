import React, { useState } from 'react';
import { usePWAInstall } from '../hooks/usePWAInstall';

export const PWAInstallButton: React.FC = () => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  if (isInstalled) {
    return null;
  }

  if (isInstallable) {
    return (
      <button
        type="button"
        onClick={install}
        className="w-full min-h-[46px] px-4 py-3 bg-[#2A3420] text-[#FFFFFF] text-[12px] sm:text-[13px] tracking-wider border-2 border-[#000000] hover:bg-[#1C2415] active:translate-y-[1px] transition-colors whitespace-nowrap focus-visible:outline-2 focus-visible:outline-black cursor-pointer flex items-center justify-center gap-2"
        title="Install Snake Arcade as App (APK)"
      >
        <span>INSTALL APP</span>
      </button>
    );
  }

  if (isIOS) {
    return (
      <>
        <button
          type="button"
          onClick={() => setShowIOSGuide(true)}
          className="w-full min-h-[46px] px-4 py-3 bg-[#2A3420] text-[#FFFFFF] text-[12px] sm:text-[13px] tracking-wider border-2 border-[#000000] hover:bg-[#1C2415] active:translate-y-[1px] transition-colors whitespace-nowrap focus-visible:outline-2 focus-visible:outline-black cursor-pointer flex items-center justify-center gap-2"
        >
          <span>INSTALL ON IOS</span>
        </button>

        {showIOSGuide && (
          <div
            role="dialog"
            aria-modal="true"
            className="absolute inset-0 bg-[#91A75E] flex flex-col items-center justify-center p-5 z-35"
          >
            <div className="w-full max-w-[260px] border-[3px] border-[#000000] bg-[#91A75E] p-5 flex flex-col items-center gap-4">
              <h3 className="text-[13px] text-[#000000] text-center leading-relaxed">
                INSTALL ON IPHONE
              </h3>
              <p className="text-[9px] text-[#000000] text-center leading-relaxed">
                1. Tap the Share button in Safari.<br />
                2. Select Add to Home Screen.
              </p>
              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                className="w-full min-h-[40px] bg-[#363636] text-[#FFFFFF] text-[11px] border-2 border-[#000000] hover:bg-[#242424] cursor-pointer"
              >
                CLOSE
              </button>
            </div>
          </div>
        )}
      </>
    );
  }

  return null;
};
