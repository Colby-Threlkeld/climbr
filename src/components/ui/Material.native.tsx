import { GlassView, isGlassEffectAPIAvailable, isLiquidGlassAvailable } from 'expo-glass-effect';
import { Platform, StyleSheet } from 'react-native';

import { useReduceTransparency } from '@/lib/useReduceTransparency';
import { material, withAlpha } from '@/theme/tokens';
import { useTheme } from '@/theme/useTheme';

import {
  BlurSurface,
  SolidSurface,
  type MaterialMode,
  type MaterialProps,
  type MaterialVariant,
} from './MaterialSurface';

// Checked once: true only on iOS 26+ builds where Apple's glass API really exists
// (some iOS 26 betas crash without the runtime check; see expo/expo#40911).
const liquidGlass =
  Platform.OS === 'ios' && isGlassEffectAPIAvailable() && isLiquidGlassAvailable();

export function useMaterialMode(variant: MaterialVariant = 'regular'): MaterialMode {
  const reduce = useReduceTransparency();
  if (variant === 'solid' || reduce) return 'solid';
  return liquidGlass ? 'liquid-glass' : 'blur';
}

// iOS 26+: Apple's Liquid Glass, tinted with our brand color at the same contrast floor. Apple
// draws its own rim and highlights, so ours (`sheen`) are only for the fallbacks (D20).
// Older iOS and Android: frosted blur. Reduce Transparency: solid.
export function Material({
  variant = 'regular',
  style,
  children,
  sheen = true,
  ...rest
}: MaterialProps) {
  const mode = useMaterialMode(variant);
  const { scheme } = useTheme();
  if (mode === 'solid' || variant === 'solid') {
    return (
      <SolidSurface style={style} sheen={sheen} {...rest}>
        {children}
      </SolidSurface>
    );
  }
  if (mode === 'blur') {
    return (
      <BlurSurface variant={variant} style={style} sheen={sheen} {...rest}>
        {children}
      </BlurSurface>
    );
  }
  const glass = material[scheme][variant];
  return (
    <GlassView
      glassEffectStyle={variant === 'sheet' ? 'regular' : 'clear'}
      tintColor={withAlpha(glass.tint, glass.alpha)}
      colorScheme={scheme}
      style={[styles.clip, style]}
      {...rest}
    >
      {children}
    </GlassView>
  );
}

const styles = StyleSheet.create({ clip: { overflow: 'hidden' } });
