export interface ClockEvent {
  /** Minute of the hour (0-59) at which this event occurs. */
  minute: number;
  /**
   * Either a literal emoji/text glyph (e.g. "🛌") rendered as SVG <text>,
   * or a path relative to the app's base URL (e.g. "icons/events/aufstehen.svg")
   * rendered as an SVG <image>. See isIconImagePath() for the discriminator.
   */
  icon: string;
  /** Optional accessible label - used for <title>/aria-label, not rendered as visible text. */
  label?: string;
}

/** Daily-repeating schedule: hour-of-day (0-23) -> events in that hour. Not date-specific. */
export type ClockEventsByHour = Partial<Record<number, ClockEvent[]>>;

const IMAGE_EXTENSION_RE = /\.(svg|png|jpe?g|webp|gif)$/i;

/** True if `icon` should be rendered as an <image> (asset path) rather than <text> (emoji/glyph). */
export function isIconImagePath(icon: string): boolean {
  return icon.includes('/') || IMAGE_EXTENSION_RE.test(icon);
}
