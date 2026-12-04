import type { ReactNode } from 'react';
import { Image, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

import { WALL_ASPECT, wallPhoto } from './data';

export type Crop = { x: number; y: number; zoom: number }; // x and y: the middle, from 0 to 1

// Where the whole photo goes, so that a `width` × `height` box shows this part of it.
export function cropRect(crop: Crop, width: number, height: number) {
  const h = Math.max(height, width / WALL_ASPECT) * crop.zoom;
  const w = h * WALL_ASPECT;
  return {
    // Never past the photo's edges.
    left: Math.min(0, Math.max(width - w, width / 2 - crop.x * w)),
    top: Math.min(0, Math.max(height - h, height / 2 - crop.y * h)),
    width: w,
    height: h,
  };
}

// A close-up of the sample wall. There's only one sample photo, so each list item shows a
// different part of it instead of the same picture. Decoration: the item has the label.
export function PhotoCrop({
  crop,
  width,
  height,
  style,
  children,
}: {
  crop: Crop;
  width: number;
  height: number;
  style?: StyleProp<ViewStyle>;
  children?: ReactNode;
}) {
  return (
    <View aria-hidden style={[styles.box, { width, height }, style]}>
      <Image source={wallPhoto} alt="" style={[styles.image, cropRect(crop, width, height)]} />
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  box: { overflow: 'hidden' },
  image: { position: 'absolute' },
});
