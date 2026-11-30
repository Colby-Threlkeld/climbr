import { fireEvent, render, screen } from '@testing-library/react-native';

import { ToastProvider } from '@/components/ui';

// Lives in src/ (not app/) because every file under app/ becomes a route.
import Index from '../../app/index';

jest.mock('@/lib/haptics', () => ({ haptics: { tap: jest.fn(), selection: jest.fn() } }));

// __DEV__ is a global Expo/Metro sets; flipping it shows what a production build renders.
const setDev = (value: boolean) => Object.assign(globalThis, { __DEV__: value });

const renderHome = () =>
  render(
    <ToastProvider>
      <Index />
    </ToastProvider>,
  );

describe('<Index />', () => {
  const realDev = __DEV__;
  afterEach(() => {
    setDev(realDev);
  });

  it('has one primary action that is honest about not being built yet', async () => {
    await renderHome();
    expect(screen.getByText('Stuck on a problem?')).toBeTruthy();
    await fireEvent.press(screen.getByRole('button', { name: 'Read a route' }));
    expect(screen.getByText('Route Reader arrives in a later build.')).toBeTruthy();
  });

  it('labels the dev wall photo as a sample and credits it (CC BY-SA)', async () => {
    await renderHome();
    expect(screen.getByText('Sample wall')).toBeTruthy();
    expect(screen.getByText(/CC BY-SA 4\.0/)).toBeTruthy();
  });

  it('shows the empty hero, not the dev photo, in production', async () => {
    setDev(false);
    await renderHome();
    expect(screen.getByText('Your first wall goes here')).toBeTruthy();
    expect(screen.queryByText('Sample wall')).toBeNull();
    expect(screen.queryByRole('button', { name: 'Component gallery' })).toBeNull();
  });
});
