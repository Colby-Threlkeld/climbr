import { fireEvent, render, screen } from '@testing-library/react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';

import { goalOptions, gymDirectory, styleOptions } from '@/dev/demo/data';

import { goalArt, styleArt } from '../answers/art';
import { HeightAnswer, WingspanAnswer } from '../answers/Body';
import { GradeCards } from '../answers/GradeCards';
import {
  ChalkHands,
  findGyms,
  firstGyms,
  GymList,
  PictureTiles,
  PinBoard,
} from '../answers/Choices';
import {
  CM_PER_INCH,
  lengthStep,
  nudge,
  releaseSpeed,
  rubberBand,
  snapTo,
  STILL_MS,
} from '../answers/drag';

jest.mock('@/lib/haptics', () => ({ haptics: { tap: jest.fn(), selection: jest.fn() } }));

// Dragging itself is checked in a real browser, like Slider.
describe('drag math', () => {
  const cm = { min: 130, max: 210, step: 1 };
  const inches = { ...cm, step: CM_PER_INCH };

  it('snaps to whole steps and stays in range', () => {
    expect(snapTo(174.6, cm)).toBe(175);
    expect(snapTo(500, cm)).toBe(210);
    expect(snapTo(0, cm)).toBe(130);
  });

  it('moves a whole inch per press in ft/in, so the number always changes', () => {
    expect(lengthStep('imperial')).toBe(CM_PER_INCH);
    const before = Math.round(175 / CM_PER_INCH);
    expect(Math.round(nudge(175, 1, inches) / CM_PER_INCH)).toBe(before + 1);
    expect(Math.round(nudge(175, -1, inches) / CM_PER_INCH)).toBe(before - 1);
  });

  it('stops buttons at both ends', () => {
    expect(nudge(210, 1, cm)).toBe(210);
    expect(nudge(130, -1, cm)).toBe(130);
  });

  it('keeps a flick’s speed, but not the speed from before a pause', () => {
    expect(releaseSpeed(40, 16)).toBe(40);
    expect(releaseSpeed(40, STILL_MS + 1)).toBe(0);
  });

  it('resists past the ends and nowhere else', () => {
    expect(rubberBand(150, 130, 210)).toBe(150);
    expect(rubberBand(220, 130, 210)).toBe(212);
  });
});

describe('onboarding answers', () => {
  it('has a drawing for every option', () => {
    for (const o of styleOptions) expect(styleArt[o]).toBeDefined();
    for (const o of goalOptions) expect(goalArt[o]).toBeDefined();
  });

  it('can be answered without dragging, and says so when it has been touched', async () => {
    const onChange = jest.fn();
    const onTouch = jest.fn();
    const onUnits = jest.fn();
    await render(
      <GestureHandlerRootView>
        <HeightAnswer
          value={175}
          units="metric"
          onChange={onChange}
          onTouch={onTouch}
          onUnits={onUnits}
        />
      </GestureHandlerRootView>,
    );
    await fireEvent.press(screen.getByLabelText('Use ft and inches'));
    expect(onUnits).toHaveBeenCalledWith('imperial');
    expect(onTouch).not.toHaveBeenCalled(); // changing units isn't an answer
    await fireEvent(screen.getByLabelText('Height'), 'accessibilityAction', {
      nativeEvent: { actionName: 'decrement' },
    });
    expect(onChange).toHaveBeenLastCalledWith(174);
    expect(onTouch).toHaveBeenCalled();
  });

  it('offers both hands and "Not sure" as radios', async () => {
    const onPick = jest.fn();
    await render(<ChalkHands value="left" onPick={onPick} />);
    expect(screen.getAllByRole('radio')).toHaveLength(3);
    expect(screen.getByRole('radio', { name: 'Left' })).toBeChecked();
    await fireEvent.press(screen.getByRole('radio', { name: 'Not sure' }));
    expect(onPick).toHaveBeenCalledWith('unsure');
  });

  it('moves the wingspan ruler with screen reader actions too', async () => {
    const onChange = jest.fn();
    await render(
      <GestureHandlerRootView>
        <WingspanAnswer
          value={180}
          heightCm={175}
          units="metric"
          footerSpace={0}
          onChange={onChange}
          onTouch={jest.fn()}
          onUnits={jest.fn()}
        />
      </GestureHandlerRootView>,
    );
    await fireEvent(screen.getByLabelText('Wingspan'), 'accessibilityAction', {
      nativeEvent: { actionName: 'increment' },
    });
    expect(onChange).toHaveBeenLastCalledWith(181);
  });

  it('keeps grade cards inside their limits, and counts trying to move as an answer', async () => {
    const onChange = jest.fn();
    const onTouch = jest.fn();
    await render(
      <GestureHandlerRootView>
        <GradeCards
          label="Grade you usually flash"
          value="V4"
          to="V4"
          footerSpace={0}
          onChange={onChange}
          onTouch={onTouch}
        />
      </GestureHandlerRootView>,
    );
    const cards = screen.getByLabelText('Grade you usually flash');
    await fireEvent(cards, 'accessibilityAction', { nativeEvent: { actionName: 'increment' } });
    expect(onChange).not.toHaveBeenCalled();
    expect(onTouch).toHaveBeenCalledTimes(1);
    await fireEvent(cards, 'accessibilityAction', { nativeEvent: { actionName: 'decrement' } });
    expect(onChange).toHaveBeenCalledWith('V3');
  });

  it('stops at the most you can pick, but still lets you put one back', async () => {
    const onToggle = jest.fn();
    await render(
      <PictureTiles
        label="Strengths"
        options={styleOptions}
        picked={['Slab', 'Crimps', 'Dynos']}
        max={3}
        onToggle={onToggle}
      />,
    );
    expect(screen.getByRole('checkbox', { name: 'Slopers' })).toBeDisabled();
    await fireEvent.press(screen.getByRole('checkbox', { name: 'Slopers' }));
    expect(onToggle).not.toHaveBeenCalled();
    await fireEvent.press(screen.getByRole('checkbox', { name: 'Slab' }));
    expect(onToggle).toHaveBeenCalledWith('Slab', false);
  });

  it('pins notes as checkboxes', async () => {
    const onToggle = jest.fn();
    await render(
      <PinBoard
        label="To improve"
        options={styleOptions}
        art={styleArt}
        picked={['Slab']}
        onToggle={onToggle}
      />,
    );
    expect(screen.getAllByRole('checkbox')).toHaveLength(styleOptions.length);
    expect(screen.getByRole('checkbox', { name: 'Slab' })).toBeChecked();
    await fireEvent.press(screen.getByRole('checkbox', { name: 'Dynos' }));
    expect(onToggle).toHaveBeenCalledWith('Dynos', true);
  });
});

describe('gym search', () => {
  it('matches every word against the name or area, in any order', () => {
    const names = (q: string) => findGyms(gymDirectory, q).map((g) => g.name);
    expect(names('GRAN')).toEqual(['Granite Room']);
    expect(names('riverside')).toEqual(['Chalk Yard', 'Sloper Social']);
    expect(names(' social  river ')).toEqual(['Sloper Social']);
    expect(names('nowhere')).toEqual([]);
  });

  it('always shows the picked gym before you search', () => {
    const last = gymDirectory[gymDirectory.length - 1];
    expect(firstGyms(gymDirectory, last.name)[0]).toBe(last);
    expect(firstGyms(gymDirectory, last.name)).toHaveLength(firstGyms(gymDirectory, null).length);
  });

  it('filters as you type, says when nothing matches, and can be cleared', async () => {
    const onPick = jest.fn();
    await render(<GymList gyms={gymDirectory} value={null} onPick={onPick} />);
    const before = screen.getAllByRole('radio').length;
    await fireEvent.changeText(screen.getByLabelText('Search gyms'), 'topout');
    expect(screen.getAllByRole('radio')).toHaveLength(1);
    await fireEvent.press(screen.getByRole('radio', { name: 'Topout Hall, Westgate' }));
    expect(onPick).toHaveBeenCalledWith('Topout Hall');
    await fireEvent.changeText(screen.getByLabelText('Search gyms'), 'zzz');
    expect(screen.queryAllByRole('radio')).toHaveLength(0);
    expect(screen.getByText(/No gyms match “zzz”/)).toBeTruthy();
    await fireEvent.press(screen.getByLabelText('Clear search'));
    expect(screen.getAllByRole('radio')).toHaveLength(before);
  });
});
