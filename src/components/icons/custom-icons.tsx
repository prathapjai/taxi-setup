// Icons lucide does not have. Draw on a 24x24 grid; use createIcon so they work everywhere a lucide icon does.
import { createIcon } from "./create-icon";

/** The Google Play store mark (a play triangle split in four), as one colour. */
export const GooglePlayIcon = createIcon(
  "GooglePlayIcon",
  <>
    <path d="M4.2 2.4 13.6 12l-9.4 9.6a1.3 1.3 0 0 1-.7-1.2V3.6c0-.5.3-1 .7-1.2Z" />
    <path d="m14.7 13.1 2.4 2.4-11 6.3 8.6-8.7Z" />
    <path d="m18.4 9.3 2.6 1.5c.9.5.9 1.9 0 2.4l-2.6 1.5-2.6-2.7 2.6-2.7Z" />
    <path d="m6.1 2.2 11 6.3-2.4 2.4-8.6-8.7Z" />
  </>,
  { filled: true },
);

/** An app store mark: the letter A in a rounded square. */
export const AppStoreIcon = createIcon(
  "AppStoreIcon",
  <>
    <rect x="2.5" y="2.5" width="19" height="19" rx="5" />
    <path d="m8 17 4-10 4 10" />
    <path d="M9.6 13h4.8" />
  </>,
);

/** A steering wheel, for "driver" / "chauffeur" spots. */
export const SteeringWheelIcon = createIcon(
  "SteeringWheelIcon",
  <>
    <circle cx="12" cy="12" r="9" />
    <circle cx="12" cy="12" r="2" />
    <path d="M12 14v7" />
    <path d="M10 12H3.5" />
    <path d="M14 12h6.5" />
  </>,
);
