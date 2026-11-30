import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react';

import type { Grade } from '@/components/ui';

import type { Units } from './format';

// In-memory profile for the demo: what onboarding fills in and Profile shows. Never persisted,
// never logged (rule 7 applies to mock body data too, so habits form early).
export type DemoProfile = {
  email: string;
  birthYear: number | null;
  birthMonth: number | null;
  heightCm: number;
  wingspanCm: number | null; // null = skipped → treated as height (ape index 0)
  units: Units;
  experience: 'new' | '1-3y' | '3y+' | null; // null = not answered yet
  grade: Grade | null;
  gym: string | null;
  strengths: string[];
  weaknesses: string[];
  goals: string[];
  hand: 'left' | 'right' | 'unsure' | null;
  injuries: string[];
  injuryNote: string;
  disclaimerAccepted: boolean;
  trainingOptIn: boolean;
};

// Sample climber (cm). Named constants: they're body data, not layout sizes.
const SAMPLE_HEIGHT_CM = 175;
const SAMPLE_WINGSPAN_CM = 180;

export const defaultProfile: DemoProfile = {
  email: '',
  birthYear: null,
  birthMonth: null,
  heightCm: SAMPLE_HEIGHT_CM,
  wingspanCm: SAMPLE_WINGSPAN_CM,
  units: 'metric',
  experience: '1-3y',
  grade: 'V4',
  gym: 'Chalk Yard',
  strengths: ['Crimps'],
  weaknesses: ['Slab'],
  goals: ['Better technique'],
  hand: 'right',
  injuries: [],
  injuryNote: '',
  disclaimerAccepted: false,
  trainingOptIn: false,
};

type Ctx = {
  profile: DemoProfile;
  update: (patch: Partial<DemoProfile>) => void;
  reset: () => void;
  age: number | null;
};

const DemoContext = createContext<Ctx | null>(null);

// Age from the 1st of the birth month (decision G2a). Enforced server-side in the real app.
export function ageOn(today: Date, year: number, month: number): number {
  let age = today.getFullYear() - year;
  if (today.getMonth() + 1 < month) age -= 1;
  return age;
}

export function DemoProvider({ children }: { children: ReactNode }) {
  const [profile, setProfile] = useState(defaultProfile);
  // Stable identity, so screens can call it from an effect without re-running it each edit.
  const update = useCallback(
    (patch: Partial<DemoProfile>) => setProfile((p) => ({ ...p, ...patch })),
    [],
  );
  const value = useMemo<Ctx>(
    () => ({
      profile,
      update,
      reset: () => setProfile(defaultProfile),
      age:
        profile.birthYear && profile.birthMonth
          ? ageOn(new Date(), profile.birthYear, profile.birthMonth)
          : null,
    }),
    [profile, update],
  );
  return <DemoContext.Provider value={value}>{children}</DemoContext.Provider>;
}

export function useDemo() {
  const ctx = useContext(DemoContext);
  if (!ctx) throw new Error('useDemo must be used inside <DemoProvider>');
  return ctx;
}
