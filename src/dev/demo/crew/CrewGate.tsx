import type { ReactNode } from 'react';

import { EmptyPanel } from '../AiStates';
import { useDemo } from '../DemoContext';
import { DemoScreen } from '../DemoScreen';

import { crewAllowed } from './state';

// Wraps every Crew screen, so a direct link can't skip the age rule. The screen is a child, so
// none of it renders for under-18s. The real app must enforce this on the server.
export function CrewGate({ tab = false, children }: { tab?: boolean; children: ReactNode }) {
  const { age } = useDemo();
  if (crewAllowed(age)) return <>{children}</>;
  return (
    <DemoScreen title="Crew" back={!tab} tabBarInset={tab}>
      <EmptyPanel
        icon="lock-closed"
        title="Crew is for climbers 18 and over for now"
        message="Everything else in the app works the same."
      />
    </DemoScreen>
  );
}

// One message for missing, private and blocked, so a link doesn't reveal which it is.
export function NotAvailable() {
  return (
    <DemoScreen title="Crew">
      <EmptyPanel
        icon="lock-closed"
        title="Not available"
        message="This may have been removed, or you may not have access to it."
      />
    </DemoScreen>
  );
}
