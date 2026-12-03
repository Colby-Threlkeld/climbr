import {
  createContext,
  useContext,
  useMemo,
  useReducer,
  type Dispatch,
  type ReactNode,
} from 'react';

import { useDemo } from '../DemoContext';

import { initialCrew } from './data';
import { crewReducer, findClimber, type CrewAction } from './state';
import { ME, type CrewState } from './types';

type Ctx = { state: CrewState; dispatch: Dispatch<CrewAction> };
const CrewContext = createContext<Ctx | null>(null);

// In memory only, like the rest of the demo: reloading starts over.
export function CrewProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(crewReducer, initialCrew);
  const value = useMemo(() => ({ state, dispatch }), [state]);
  return <CrewContext.Provider value={value}>{children}</CrewContext.Provider>;
}

export function useCrew() {
  const ctx = useContext(CrewContext);
  if (!ctx) throw new Error('useCrew must be used inside <CrewProvider>');
  return ctx;
}

// Looks up a climber, including you. Undefined means missing or blocked.
export function useFindClimber() {
  const { state } = useCrew();
  const { profile } = useDemo();
  return (id: string) =>
    id === ME
      ? { id: ME, name: profile.name || 'You', gym: profile.gym ?? 'No home gym' }
      : findClimber(state, id);
}
