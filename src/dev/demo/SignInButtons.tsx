import { ActivityIndicator, StyleSheet, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';

import { PressableScale, Text } from '@/components/ui';
import { haptics } from '@/lib/haptics';
import { borderWidth, prominent, radii, signIn, spacing } from '@/theme/tokens';
import { useTheme } from '@/theme/useTheme';

export type Provider = 'apple' | 'google' | 'facebook';

// UI only: nothing is connected, and nothing is sent anywhere. Each logo keeps its company's own
// shape and colors. All three buttons are the same size, so none looks like the "right" choice.
// Before launch, check each company's current button rules. Google's web sign-in may require
// its own ready-made button.
const PROVIDERS: { id: Provider; name: string }[] = [
  { id: 'apple', name: 'Apple' },
  { id: 'google', name: 'Google' },
  { id: 'facebook', name: 'Facebook' },
];

export function SignInButtons({
  busy,
  disabled,
  onPick,
}: {
  busy: Provider | null;
  disabled: boolean;
  onPick: (provider: Provider) => void;
}) {
  const { scheme } = useTheme();
  return (
    <View style={styles.stack}>
      {PROVIDERS.map(({ id, name }) => {
        // Apple's is black, or white in dark mode. The others stay white, which suits their logos.
        const look = id === 'apple' ? signIn.apple[scheme] : signIn.light;
        const label = `Continue with ${name}`;
        return (
          <PressableScale
            key={id}
            accessibilityRole="button"
            accessibilityLabel={label}
            aria-busy={busy === id}
            aria-disabled={disabled}
            disabled={disabled}
            dimmed={false}
            onPress={() => {
              haptics.tap();
              onPick(id);
            }}
            style={[styles.button, { backgroundColor: look.fill, borderColor: look.edge }]}
          >
            <View style={styles.logo}>
              {busy === id ? (
                <ActivityIndicator color={look.text} />
              ) : (
                <Logo id={id} color={look.text} />
              )}
            </View>
            <Text variant="headline" style={[styles.label, { color: look.text }]}>
              {label}
            </Text>
          </PressableScale>
        );
      })}
    </View>
  );
}

function Logo({ id, color }: { id: Provider; color: string }) {
  const box = id === 'google' ? 48 : 24;
  return (
    <Svg width={LOGO} height={LOGO} viewBox={`0 0 ${box} ${box}`}>
      {id === 'apple' ? <Path d={APPLE} fill={color} /> : null}
      {id === 'facebook' ? <Path d={FACEBOOK} fill={signIn.facebook} /> : null}
      {id === 'google'
        ? GOOGLE.map((d, i) => <Path key={d} d={d} fill={signIn.google[i]} />)
        : null}
    </Svg>
  );
}

const LOGO = 22;
const APPLE =
  'M12.152 6.896c-.948 0-2.415-1.078-3.96-1.04-2.04.027-3.91 1.183-4.961 3.014-2.117 3.675-.546 9.103 1.519 12.09 1.013 1.454 2.208 3.09 3.792 3.039 1.52-.065 2.09-.987 3.935-.987 1.831 0 2.35.987 3.96.948 1.637-.026 2.676-1.48 3.676-2.948 1.156-1.688 1.636-3.325 1.662-3.415-.039-.013-3.182-1.221-3.22-4.857-.026-3.04 2.48-4.494 2.597-4.559-1.429-2.09-3.623-2.324-4.39-2.376-2-.156-3.675 1.09-4.61 1.09zM15.53 3.83c.843-1.012 1.4-2.427 1.245-3.83-1.207.052-2.662.805-3.532 1.818-.78.896-1.454 2.338-1.273 3.714 1.338.104 2.715-.688 3.559-1.701';
const FACEBOOK =
  'M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z';
// In the same order as signIn.google: red, blue, yellow, green.
const GOOGLE = [
  'M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z',
  'M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z',
  'M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z',
  'M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z',
];

const styles = StyleSheet.create({
  stack: { gap: spacing.sm },
  button: {
    minHeight: prominent.height,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    paddingHorizontal: spacing.lg,
    borderWidth: borderWidth.hairline,
    borderRadius: radii.full,
  },
  logo: { width: LOGO, height: LOGO, alignItems: 'center', justifyContent: 'center' },
  label: { flexShrink: 1 },
});
