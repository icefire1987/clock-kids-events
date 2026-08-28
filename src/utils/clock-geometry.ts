export interface Point {
  x: number;
  y: number;
}

export interface HandAngles {
  hourAngle: number;
  minuteAngle: number;
  secondAngle: number;
}

/**
 * Position on the clock face for a given angle/radius.
 * angleDeg: 0 = 12 o'clock, increasing clockwise. viewBox is 0-200, center (100,100).
 */
export function pointOnClockFace(angleDeg: number, radius: number, cx = 100, cy = 100): Point {
  const rad = (angleDeg * Math.PI) / 180;
  return { x: cx + radius * Math.sin(rad), y: cy - radius * Math.cos(rad) };
}

/** Hand angles (degrees, 0 = 12 o'clock, clockwise) derived from a Date. */
export function handAngles(date: Date): HandAngles {
  const hours = date.getHours() % 12;
  const minutes = date.getMinutes();
  const seconds = date.getSeconds();
  return {
    hourAngle: hours * 30 + minutes * 0.5,
    minuteAngle: minutes * 6 + seconds * 0.1,
    secondAngle: seconds * 6,
  };
}

/** Angle for a given minute-of-hour (0-59), same convention as an event's position on the rim. */
export function minuteAngle(minute: number): number {
  return minute * 6;
}
