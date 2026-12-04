import { Fraunces_600SemiBold } from '@expo-google-fonts/fraunces';
import { useFonts } from 'expo-font';
import { createContext, useContext, type ReactNode } from 'react';

import { titleFamily } from './tokens';

const TitleFontReady = createContext(false);

// Loads the title font (Fraunces SemiBold, SIL OFL; D33, replacing Bricolage Grotesque).
// Titles use the system font until it's ready, or for good if it can't load (e.g. offline),
// so a slow gym connection never leaves the app blank.
export function TitleFontProvider({ children }: { children: ReactNode }) {
  const [loaded] = useFonts({
    // One weight is all titles need.
    [titleFamily]: Fraunces_600SemiBold,
  });
  return <TitleFontReady.Provider value={loaded}>{children}</TitleFontReady.Provider>;
}

export function useTitleFontReady() {
  return useContext(TitleFontReady);
}
