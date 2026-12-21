// Thin wrapper over @capacitor/haptics that respects the settings toggle and never throws.
import { Haptics, ImpactStyle, NotificationType } from '@capacitor/haptics';
import { save } from './save.js';

function run(fn) {
  if (!save.settings.haptics) return;
  try {
    const p = fn();
    if (p && p.catch) p.catch(() => {});
  } catch (_) {
    /* no haptics on this device */
  }
}

export const haptics = {
  light: () => run(() => Haptics.impact({ style: ImpactStyle.Light })),
  medium: () => run(() => Haptics.impact({ style: ImpactStyle.Medium })),
  wrong: () =>
    run(() => {
      Haptics.impact({ style: ImpactStyle.Light });
      setTimeout(() => Haptics.impact({ style: ImpactStyle.Light }).catch(() => {}), 90);
    }),
  success: () => run(() => Haptics.notification({ type: NotificationType.Success })),
};
