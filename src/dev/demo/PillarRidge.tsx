import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { Card, Chip, Text } from '@/components/ui';
import { spacing } from '@/theme/tokens';

import { pillarHistory, pillars } from './data';
import { ChipRow } from './Group';
import { Ridge, RIDGE } from './Ridge';

// The ridge's floor and ceiling. Scores bunch up in the middle, so on a 0–100 scale every ridge
// looked flat. It's the same for every pillar, so they can be compared, and every score is
// written below it.
const SCALE = { min: 40, max: 85 };
const heightOf = (score: number) => {
  const t = (score - SCALE.min) / (SCALE.max - SCALE.min);
  return RIDGE.base + Math.min(Math.max(t, 0), 1) * (RIDGE.peak - RIDGE.base);
};

// One technique pillar at a time, over the climber's last reviews. It starts on the latest.
export function PillarRidge() {
  const [key, setKey] = useState<(typeof pillars)[number]['key']>(pillars[0].key);
  const scores = pillarHistory[key];
  const latest = scores.length - 1;
  const [review, setReview] = useState(latest);
  const change = scores[review] - scores[0];
  const since =
    review === 0
      ? 'Your first review'
      : `${change < 0 ? '−' : '+'}${Math.abs(change)} since your first review`;
  const text = (i: number) =>
    `${i === latest ? 'Latest review' : `Review ${i + 1}`}: ${scores[i]} out of 100`;

  return (
    <View style={styles.root}>
      <ChipRow label="Technique pillar" single>
        {pillars.map((p) => (
          <Chip
            key={p.key}
            label={p.label}
            selected={p.key === key}
            onToggle={() => setKey(p.key)}
            single
          />
        ))}
      </ChipRow>
      <Card style={styles.card}>
        <Text variant="title2" aria-live="polite" style={styles.numbers}>
          {text(review)}
        </Text>
        <Text variant="subhead" color="textSecondary" style={styles.numbers}>
          {since}
        </Text>
        <Ridge
          heights={scores.map(heightOf)}
          value={review}
          onChange={setReview}
          label="Review"
          format={text}
          mark={(i) => ({
            content: (
              <Text
                variant="footnote"
                dense
                color={i === review ? 'textPrimary' : 'textSecondary'}
                style={styles.numbers}
              >
                {scores[i]}
              </Text>
            ),
          })}
        />
      </Card>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { gap: spacing.sm },
  card: { gap: spacing.xxs, overflow: 'hidden' },
  numbers: { fontVariant: ['tabular-nums'] },
});
