import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  Download,
  Share,
  PlusSquare,
  X,
  MoreVertical,
  Monitor,
  CheckCircle2,
  Globe,
  Copy,
  Check,
  Compass,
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

const BANNER_DISMISS_KEY = 'dek_install_banner_dismissed_v1';

export const InstallAppButton: React.FC<InstallAppButtonProps> = ({ isDarkMode, className = '' }) => {
  const { canInstall, isInstalled, platform, isSafariOnIOS, isInAppBrowser, promptInstall } =
    useInstallPrompt();
  const [showGuide, setShowGuide] = useState(false);
  const [copied, setCopied] = useState(false);
  const [bannerDismissed, setBannerDismissed] = useState<boolean>(() => {
    try {
      return localStorage.getItem(BANNER_DISMISS_KEY) === 'true';
    } catch {
      return false;
    }
  });

  useEffect(() => {
    if (!copied) return;
    const t = setTimeout(() => setCopied(false), 2200);
    return () => clearTimeout(t);
  }, [copied]);

  if (isInstalled) return null;

  const handleClick = async () => {
    if (canInstall) {
      const outcome = await promptInstall();
      if (outcome === 'accepted') return;
    }
    setShowGuide(true);
  };

  const dismissBanner = () => {
    setBannerDismissed(true);
    try {
      localStorage.setItem(BANNER_DISMISS_KEY, 'true');
    } catch {
      // ignore
    }
  };

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
    } catch {
      // Fallback: select the URL so the user can copy it manually.
      try {
        const el = document.createElement('textarea');
        el.value = window.location.href;
        document.body.appendChild(el);
        el.select();
        document.execCommand('copy');
        document.body.removeChild(el);
        setCopied(true);
      } catch {
        setCopied(false);
      }
    }
  };

  // On iOS, installation is only possible from Safari. If we detect an in-app
  // browser (Instagram/WhatsApp/etc.) or a non-Safari iOS browser, guide the
  // user to reopen the page in Safari first.
  const iosNeedsSafari = platform === 'ios' && (isInAppBrowser || !isSafariOnIOS);

  const steps: GuideStep[] =
    platform === 'ios'
      ? iosNeedsSafari
        ? [
            {
              icon: Compass,
              text: 'You\u2019re inside another app\u2019s browser. Open the \u2022\u2022\u2022 menu and choose \u201cOpen in Safari\u201d (or copy the link below and paste it into Safari).',
            },
            {
              icon: Share,
              text: 'In Safari, tap the Share button \u2014 the square with an arrow pointing up \u2014 in the toolbar at the bottom of the screen.',
            },
            {
              icon: PlusSquare,
              text: 'Scroll down the Share menu and tap \u201cAdd to Home Screen\u201d, then tap \u201cAdd\u201d in the top-right corner.',
            },
          ]
        : [
            {
              icon: Share,
              text: 'Tap the Share button \u2014 the square with an arrow pointing up \u2014 in Safari\u2019s toolbar at the bottom of the screen.',
            },
            {
              icon: PlusSquare,
              text: 'Scroll down the Share menu and tap \u201cAdd to Home Screen\u201d.',
            },
            {
              icon: CheckCircle2,
              text: 'Tap \u201cAdd\u201d in the top-right corner. The Dek icon appears on your Home Screen and opens full-screen, like a native app.',
            },
          ]
      : platform === 'android'
      ? [
          {
            icon: MoreVertical,
            text: 'Tap the \u22ee menu in the top-right corner of Chrome.',
          },
          {
            icon: PlusSquare,
            text: 'Tap \u201cInstall app\u201d (or \u201cAdd to Home screen\u201d).',
          },
          {
            icon: CheckCircle2,
            text: 'Tap \u201cInstall\u201d \u2014 Dek is added to your home screen and opens full-screen.',
          },
        ]
      : [
          {
            icon: Download,
            text: 'Click the install icon at the right end of the address bar (a small screen with a down arrow).',
          },
          {
            icon: MoreVertical,
            text: 'Or open the \u22ee menu and choose \u201cInstall Dek\u201d / \u201cInstall app\u201d.',
          },
          { icon: Monitor, text: 'Dek opens in its own distraction-free window.' },
        ];

  const showIosBanner = platform === 'ios' && !bannerDismissed && !showGuide;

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
        <span className="font-sans">
          <span className="sm:hidden">Install</span>
          <span className="hidden sm:inline">Install App</span>
        </span>
      </button>

      {/* iOS: Apple has no one-tap install, so surface the Home Screen steps proactively */}
      {/* Rendered through a portal so the navbar's backdrop-filter can't become
          the containing block for these fixed overlays. */}
      {showIosBanner && createPortal(
        <div
          className={`fixed left-2 right-2 bottom-[calc(env(safe-area-inset-bottom,0px)+72px)] sm:left-auto sm:right-4 sm:bottom-4 sm:max-w-sm z-[65] rounded-2xl border shadow-2xl p-4 pr-3 flex items-start gap-3 animate-fadeIn ${
            isDarkMode
              ? 'bg-neutral-900/95 border-white/10 text-neutral-100 backdrop-blur-xl'
              : 'bg-white/97 border-neutral-200 text-neutral-900 backdrop-blur-xl'
          }`}
          role="dialog"
          aria-live="polite"
        >
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-amber-400 to-orange-600 text-black flex items-center justify-center shrink-0">
            <Download className="w-5 h-5" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-bold leading-tight">Install Dek on iPhone</p>
            <p className="text-xs leading-relaxed text-neutral-500 dark:text-neutral-400 mt-1">
              {iosNeedsSafari
                ? 'Open this page in Safari, then tap Share \u2192 \u201cAdd to Home Screen\u201d.'
                : 'Tap Share \u2192 \u201cAdd to Home Screen\u201d. Apple has no automatic install button.'}
            </p>
            <div className="flex items-center gap-2 mt-2.5">
              <button
                type="button"
                onClick={() => setShowGuide(true)}
                className="px-3 py-1.5 rounded-lg text-[11px] font-bold bg-gradient-to-r from-amber-400 to-orange-500 text-black cursor-pointer"
              >
                Show me how
              </button>
              {iosNeedsSafari && (
                <button
                  type="button"
                  onClick={copyLink}
                  className={`px-3 py-1.5 rounded-lg text-[11px] font-semibold border cursor-pointer flex items-center gap-1 ${
                    isDarkMode
                      ? 'border-white/15 text-neutral-200 hover:bg-white/10'
                      : 'border-neutral-200 text-neutral-700 hover:bg-neutral-100'
                  }`}
                >
                  {copied ? <Check className="w-3 h-3 text-emerald-500" /> : <Copy className="w-3 h-3" />}
                  {copied ? 'Copied' : 'Copy link'}
                </button>
              )}
            </div>
          </div>
          <button
            type="button"
            onClick={dismissBanner}
            aria-label="Dismiss"
            className="p-1 rounded-lg hover:bg-black/10 dark:hover:bg-white/10 shrink-0 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>,
        document.body
      )}

      {showGuide && createPortal(
        <div
          className="fixed inset-0 z-[80] flex items-start sm:items-center justify-center p-3 sm:p-4 pt-[max(0.75rem,env(safe-area-inset-top))] bg-black/75 backdrop-blur-md animate-fadeIn overflow-y-auto"
          onClick={() => setShowGuide(false)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Install Dek as an app"
            onClick={(event) => event.stopPropagation()}
            className={`w-full max-w-md max-h-[calc(100dvh-1.5rem)] overflow-y-auto rounded-3xl border shadow-2xl ${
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
                  <h3 className="text-base font-bold leading-tight">
                    {platform === 'ios' ? 'Install Dek on iPhone' : 'Install Dek'}
                  </h3>
                  <p className="text-xs text-neutral-500 dark:text-neutral-400">
                    {platform === 'ios'
                      ? 'Add it to your Home Screen in three taps.'
                      : 'Use it full-screen with a home-screen / desktop icon.'}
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
                  className="w-full flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-gradient-to-r from-amber-400 to-orange-500 text-black text-sm font-bold cursor-pointer"
                >
                  <Download className="w-4 h-4" />
                  Install now
                </button>
              ) : (
                <>
                  {platform === 'ios' && (
                    <div
                      className={`mb-3 flex items-center gap-3 rounded-2xl border p-3 ${
                        isDarkMode
                          ? 'border-amber-400/30 bg-amber-400/10'
                          : 'border-amber-300 bg-amber-50'
                      }`}
                    >
                      <span
                        className={`flex items-center justify-center w-10 h-10 rounded-xl border shrink-0 ${
                          isDarkMode
                            ? 'bg-neutral-900 border-white/15 text-amber-300'
                            : 'bg-white border-amber-300 text-amber-700'
                        }`}
                      >
                        <Share className="w-5 h-5" />
                      </span>
                      <p className="text-xs leading-relaxed font-medium">
                        This is the <strong>Share</strong> button. It lives in Safari&rsquo;s toolbar
                        at the bottom of the screen (top-right on iPad).
                      </p>
                    </div>
                  )}

                  <ol className="space-y-3.5 py-1">
                    {steps.map((step, index) => {
                      const Icon = step.icon;
                      return (
                        <li key={index} className="flex items-start gap-3">
                          <span
                            className={`mt-0.5 flex items-center justify-center w-9 h-9 rounded-xl shrink-0 ${
                              isDarkMode
                                ? 'bg-white/5 border border-white/10 text-amber-300'
                                : 'bg-amber-50 border border-amber-200 text-amber-700'
                            }`}
                          >
                            <Icon className="w-[18px] h-[18px]" />
                          </span>
                          <span className="text-[13.5px] leading-relaxed">
                            <span className="font-bold mr-1.5">{index + 1}.</span>
                            {step.text}
                          </span>
                        </li>
                      );
                    })}
                  </ol>
                </>
              )}

              {platform === 'ios' && iosNeedsSafari && (
                <button
                  type="button"
                  onClick={copyLink}
                  className={`mt-3 w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold border cursor-pointer transition-colors ${
                    isDarkMode
                      ? 'border-white/15 text-neutral-200 hover:bg-white/10'
                      : 'border-neutral-200 text-neutral-700 hover:bg-neutral-100'
                  }`}
                >
                  {copied ? <Check className="w-4 h-4 text-emerald-500" /> : <Copy className="w-4 h-4" />}
                  {copied ? 'Link copied \u2014 paste it into Safari' : 'Copy link to open in Safari'}
                </button>
              )}

              <div
                className={`mt-3 flex items-start gap-2 rounded-xl border p-3 text-xs leading-relaxed ${
                  isDarkMode
                    ? 'bg-white/5 border-white/10 text-neutral-400'
                    : 'bg-neutral-50 border-neutral-200 text-neutral-600'
                }`}
              >
                <Globe className="w-4 h-4 mt-0.5 shrink-0 text-emerald-500" />
                <span>
                  {platform === 'ios'
                    ? 'On iPhone and iPad, apps are only added from Safari\u2019s Share menu \u2014 Apple does not allow a one-tap install button.'
                    : 'Works on phones, tablets and laptops (Chrome, Edge, Brave, Samsung Internet, Safari). Your account and data stay exactly the same.'}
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
        </div>,
        document.body
      )}
    </>
  );
};
