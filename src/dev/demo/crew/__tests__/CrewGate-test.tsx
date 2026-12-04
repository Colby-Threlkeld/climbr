import { render, screen } from '@testing-library/react-native';
import type { ReactNode } from 'react';

import { Text } from '@/components/ui';

import { useDemo } from '../../DemoContext';
import { CrewGate } from '../CrewGate';

jest.mock('../../DemoContext', () => ({ useDemo: jest.fn() }));
// The page shell needs the router and the onboarding finale; only the gate matters here.
jest.mock('../../DemoScreen', () => ({
  DemoScreen: ({ children }: { children: ReactNode }) => children,
}));

const renderAt = async (age: number | null) => {
  jest.mocked(useDemo).mockReturnValue({ age } as ReturnType<typeof useDemo>);
  await render(
    <CrewGate>
      <Text>Feed</Text>
    </CrewGate>,
  );
};

describe('<CrewGate />', () => {
  it('shows no Crew content at 17', async () => {
    await renderAt(17);
    expect(screen.queryByText('Feed')).toBeNull();
    expect(screen.getByText('Crew is for climbers 18 and over for now')).toBeTruthy();
  });

  it.each([18, null])('shows Crew when age is %s', async (age) => {
    await renderAt(age);
    expect(screen.getByText('Feed')).toBeTruthy();
  });
});
