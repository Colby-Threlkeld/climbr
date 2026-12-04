import * as Haptics from 'expo-haptics';

// Fire-and-forget: a missed buzz (Low Power Mode, haptics off in settings) must never break a press.
const ignore = () => {};
const impact = (style: Haptics.ImpactFeedbackStyle) => Haptics.impactAsync(style).catch(ignore);
const later = (ms: number, run: () => void) => setTimeout(run, ms);

// Haptics are a reward, so they're rare on purpose (D35). `selection` and `tap` are the quiet
// everyday ticks; `success`, `heavy` and `summit` are for the few moments that should be felt.
// Every place that uses the strong ones is listed in decisions.md (D35).
export const haptics = {
  tap(): void {
    impact(Haptics.ImpactFeedbackStyle.Light);
  },
  selection(): void {
    Haptics.selectionAsync().catch(ignore);
  },
  // Something you did landed: an answer locks in, a session is shared.
  success(): void {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(ignore);
  },
  // A single solid thud: the climber grabs a hold, a big moment arrives.
  heavy(): void {
    impact(Haptics.ImpactFeedbackStyle.Heavy);
  },
  // The biggest one in the app: topping out. Three rising hits, then the success pattern.
  summit(): void {
    impact(Haptics.ImpactFeedbackStyle.Medium);
    later(90, () => impact(Haptics.ImpactFeedbackStyle.Heavy));
    later(180, () => impact(Haptics.ImpactFeedbackStyle.Heavy));
    later(320, () =>
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(ignore),
    );
  },
};
