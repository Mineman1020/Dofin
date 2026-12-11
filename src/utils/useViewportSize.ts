import { useEffect, useState } from 'react';

export interface ViewportSize {
  width: number;
  height: number;
  /** Orientation flag that flips immediately via matchMedia, even while
   *  mobile browsers still report stale width/height after a rotation. */
  isLandscape: boolean;
}

const FALLBACK: ViewportSize = { width: 1280, height: 800, isLandscape: true };

function readViewport(): ViewportSize {
  if (typeof window === 'undefined') return FALLBACK;
  const width = Math.round(window.innerWidth);
  const height = Math.round(window.innerHeight);
  let isLandscape = width > height;
  try {
    // matchMedia flips as soon as the OS orientation changes, which is more
    // reliable than innerWidth/innerHeight on iOS Safari right after rotating.
    isLandscape = window.matchMedia('(orientation: landscape)').matches || width > height;
  } catch {
    // matchMedia unavailable: keep the width/height comparison.
  }
  return { width, height, isLandscape };
}

function sameSize(a: ViewportSize, b: ViewportSize) {
  return a.width === b.width && a.height === b.height && a.isLandscape === b.isLandscape;
}

/**
 * Tracks the visible viewport size and orientation.
 *
 * Mobile browsers (especially iOS Safari) fire `orientationchange` before the
 * new dimensions are readable, and report stale values for a few hundred
 * milliseconds afterwards. We measure on the next frame and again after short
 * delays so the layout always ends up matching the real orientation.
 */
export function useViewportSize(): ViewportSize {
  const [size, setSize] = useState<ViewportSize>(readViewport);

  useEffect(() => {
    if (typeof window === 'undefined') return;

    let frame = 0;
    let timers: ReturnType<typeof setTimeout>[] = [];

    const measure = () => {
      const next = readViewport();
      setSize((prev) => (sameSize(prev, next) ? prev : next));
    };

    const schedule = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(measure);
      timers.forEach(clearTimeout);
      timers = [setTimeout(measure, 120), setTimeout(measure, 320), setTimeout(measure, 650)];
    };

    window.addEventListener('resize', schedule);
    window.addEventListener('orientationchange', schedule);

    const visualViewport = window.visualViewport;
    visualViewport?.addEventListener('resize', schedule);

    let orientationQuery: MediaQueryList | null = null;
    const handleOrientationQuery = () => schedule();
    try {
      orientationQuery = window.matchMedia('(orientation: landscape)');
      orientationQuery.addEventListener?.('change', handleOrientationQuery);
    } catch {
      orientationQuery = null;
    }

    const screenOrientation = window.screen?.orientation;
    screenOrientation?.addEventListener?.('change', schedule);

    return () => {
      cancelAnimationFrame(frame);
      timers.forEach(clearTimeout);
      window.removeEventListener('resize', schedule);
      window.removeEventListener('orientationchange', schedule);
      visualViewport?.removeEventListener('resize', schedule);
      orientationQuery?.removeEventListener?.('change', handleOrientationQuery);
      screenOrientation?.removeEventListener?.('change', schedule);
    };
  }, []);

  return size;
}
