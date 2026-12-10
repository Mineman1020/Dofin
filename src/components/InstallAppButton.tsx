import React, { useState } from 'react';
import {
  Download,
  Share,
  PlusSquare,
  X,
  MoreVertical,
  Monitor,
  CheckCircle2,
  Globe,
} from 'lucide-react';
import { useInstallPrompt } from '../utils/useInstallPrompt';

interface InstallAppButtonProps {
  isDarkMode: boolean;
  className?: string;
}

interface GuideStep {
  icon: React.ComponentType<{ className?: string }>;
  text: string;
}

export const InstallAppButton: React.FC<InstallAppButtonProps> = ({ isDarkMode, className = '' }) => {
  const { canInstall, isInstalled, platform, promptInstall } = useInstallPrompt();
  const [showGuide, setShowGuide] = useState(false);

  if (isInstalled) return null;

  const handleClick = async () => {
    if (canInstall) {
      const outcome = await promptInstall();
      if (outcome === 'accepted') return;
    }
    setShowGuide(true);
  };

  const steps: GuideStep[] =
    platform === 'ios'
      ? [
          { icon: Share, text: 'Tap the Share button in Safari\u2019s toolbar.' },
          { icon: PlusSquare, text: 'Scroll down and tap \u201cAdd to Home Screen\u201d.' },
          { icon: CheckCircle2, text: 'Tap \u201cAdd\u201d \u2014 Dek appears on your home screen like a native app.' },
        ]
      : platform === 'android'
      ? [
          { icon: MoreVertical, text: 'Open your browser\u2019s menu (the \u22ee button).' },
          { icon: PlusSquare, text: 'Tap \u201cInstall app\u201d or \u201cAdd to Home screen\u201d.' },
          { icon: CheckCircle2, text: 'Confirm \u2014 Dek opens full-screen from your home screen.' },
        ]
      : [
          { icon: Download, text: 'Look for the install icon in your browser\u2019s address bar.' },
          { icon: MoreVertical, text: 'Or open the \u22ee menu and choose \u201cInstall Dek\u201d / \u201cInstall app\u201d.' },
          { icon: Monitor, text: 'Dek opens in its own distraction-free window.' },
        ];

  return (
    <>
      <button
        type="button"
        id="install-app-btn"
        onClick={handleClick}
        title="Install Dek as an app on this device"
        className={`apple-hover flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-medium cursor-pointer shadow-sm transition-colors ${
          isDarkMode
            ? 'border-emerald-500/30 bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-300'
            : 'border-emerald-300 bg-emerald-50 hover:bg-emerald-100 text-emerald-800'
        } ${className}`}
      >
        <Download className="w-3.5 h-3.5" />
        <span className="hidden sm:inline font-sans">Install App</span>
      </button>

      {showGuide && (
        <div
          className="fixed inset-0 z-[70] flex items-center justify-center p-4 bg-black/75 backdrop-blur-md animate-fadeIn"
          onClick={() => setShowGuide(false)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Install Dek as an app"
            onClick={(event) => event.stopPropagation()}
            className={`w-full max-w-md max-h-[calc(100dvh-2rem)] overflow-y-auto rounded-3xl border shadow-2xl ${
              isDarkMode
                ? 'bg-neutral-950 border-white/10 text-neutral-100'
                : 'bg-white border-neutral-200 text-neutral-900'
            }`}
          >
            <div className="flex items-start justify-between gap-3 p-5 pb-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-amber-400 to-orange-600 flex items-center justify-center text-black shrink-0">
                  <Download className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold leading-tight">Install Dek</h3>
                  <p className="text-xs text-neutral-500 dark:text-neutral-400">
                    Use it full-screen with a home-screen / desktop icon.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowGuide(false)}
                className="p-1.5 rounded-lg hover:bg-black/10 dark:hover:bg-white/10 transition-colors cursor-pointer"
                aria-label="Close"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="px-5 pb-2">
              {canInstall ? (
                <button
                  type="button"
                  onClick={async () => {
                    const outcome = await promptInstall();
                    if (outcome === 'accepted') setShowGuide(false);
                  }}
                  className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-amber-400 to-orange-500 text-black text-sm font-bold cursor-pointer"
                >
                  <Download className="w-4 h-4" />
                  Install now
                </button>
              ) : (
                <ol className="space-y-3 py-1">
                  {steps.map((step, index) => {
                    const Icon = step.icon;
                    return (
                      <li key={index} className="flex items-start gap-3">
                        <span
                          className={`mt-0.5 flex items-center justify-center w-8 h-8 rounded-xl shrink-0 ${
                            isDarkMode
                              ? 'bg-white/5 border border-white/10 text-amber-300'
                              : 'bg-amber-50 border border-amber-200 text-amber-700'
                          }`}
                        >
                          <Icon className="w-4 h-4" />
                        </span>
                        <span className="text-sm leading-relaxed">
                          <span className="font-semibold mr-1">{index + 1}.</span>
                          {step.text}
                        </span>
                      </li>
                    );
                  })}
                </ol>
              )}

              <div
                className={`mt-3 flex items-start gap-2 rounded-xl border p-3 text-[11px] leading-relaxed ${
                  isDarkMode
                    ? 'bg-white/5 border-white/10 text-neutral-400'
                    : 'bg-neutral-50 border-neutral-200 text-neutral-600'
                }`}
              >
                <Globe className="w-3.5 h-3.5 mt-0.5 shrink-0 text-emerald-500" />
                <span>
                  Works on phones, tablets and laptops (Chrome, Edge, Brave, Samsung Internet, Safari).
                  Your account and data stay exactly the same.
                </span>
              </div>
            </div>

            <div className="p-5 pt-3">
              <button
                type="button"
                onClick={() => setShowGuide(false)}
                className={`w-full px-4 py-2.5 rounded-xl text-sm font-semibold cursor-pointer transition-colors ${
                  isDarkMode
                    ? 'bg-white/10 hover:bg-white/15 text-white'
                    : 'bg-neutral-900 hover:bg-neutral-800 text-white'
                }`}
              >
                Got it
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
