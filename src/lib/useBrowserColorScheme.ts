import { useEffect } from 'react';

import type { ColorScheme } from '@/theme/tokens';

// Web only: tells the browser which mode we're in, so the parts it draws itself (scrollbars,
// the area behind the page) match. Without this, dark mode keeps a white scrollbar.
export function useBrowserColorScheme(scheme: ColorScheme) {
  useEffect(() => {
    const { style } = document.documentElement;
    const before = style.colorScheme;
    style.colorScheme = scheme;
    return () => {
      style.colorScheme = before;
    };
  }, [scheme]);
}
