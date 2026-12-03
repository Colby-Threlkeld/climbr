import type { KeyDownEvent } from 'react-native';

// The web version on purpose: on phones the file beside it does nothing.
const { spaceToPress } = jest.requireActual<typeof import('../../../lib/spaceToPress')>(
  '../../../lib/spaceToPress.ts',
);

function press(key: string, role?: string, repeat = false) {
  const onPress = jest.fn();
  const preventDefault = jest.fn();
  spaceToPress(
    { nativeEvent: { key, repeat }, preventDefault } as unknown as KeyDownEvent,
    role,
    onPress,
  );
  return { pressed: onPress.mock.calls.length, stopped: preventDefault.mock.calls.length };
}

it('presses checkboxes, radios, switches and tabs, once per press', () => {
  for (const role of ['checkbox', 'radio', 'switch', 'tab']) {
    expect(press(' ', role)).toEqual({ pressed: 1, stopped: 1 });
  }
  expect(press(' ', 'radio', true)).toEqual({ pressed: 0, stopped: 1 });
});

it('leaves buttons, links and other keys to react-native-web', () => {
  for (const [key, role] of [
    [' ', 'button'],
    [' ', 'link'],
    [' ', undefined],
    ['Enter', 'radio'],
  ]) {
    expect(press(key!, role)).toEqual({ pressed: 0, stopped: 0 });
  }
});
