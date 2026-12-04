import { useState } from 'react';

import { Button } from '@/components/ui';
import { haptics } from '@/lib/haptics';

import { ConfirmSheet } from './ConfirmSheet';
import { useCrew } from './CrewContext';
import { SmallButton } from './SmallButton';
import type { Climber } from './types';

// Follow → Requested → Following. The demo never fakes the other person's approval.
// Filled blue while it's an invitation (Follow), quiet once it's done, as on Instagram.
export function FollowButton({
  climber,
  compact = false,
  wide = false,
}: {
  climber: Climber;
  compact?: boolean;
  wide?: boolean; // full width, on a profile
}) {
  const { state, dispatch } = useCrew();
  const [confirming, setConfirming] = useState(false);
  const { id, name } = climber;
  const status = state.following[id] ?? 'none';
  const look = {
    none: { label: 'Follow', spoken: `Follow ${name}` },
    requested: { label: 'Requested', spoken: `Requested. Cancel follow request to ${name}` },
    following: { label: 'Following', spoken: `Following. Unfollow ${name}` },
  }[status];

  const press = () => {
    if (status === 'following') setConfirming(true);
    else {
      if (status === 'none') haptics.selection();
      dispatch({ type: status === 'none' ? 'follow' : 'unfollow', id });
    }
  };

  return (
    <>
      {compact ? (
        <SmallButton
          label={look.label}
          accessibilityLabel={look.spoken}
          strong={status === 'none'}
          onPress={press}
        />
      ) : (
        <Button
          label={look.label}
          accessibilityLabel={look.spoken}
          variant={status === 'none' ? 'primary' : 'secondary'}
          icon={status === 'following' ? 'chevron-down' : undefined}
          style={wide ? { alignSelf: 'stretch' } : undefined}
          onPress={press}
        />
      )}
      <ConfirmSheet
        visible={confirming}
        onClose={() => setConfirming(false)}
        title={`Unfollow ${name}?`}
        message="You won't see their climbs. To follow them again, you'll need their approval."
        action="Unfollow"
        onConfirm={() => dispatch({ type: 'unfollow', id })}
      />
    </>
  );
}
