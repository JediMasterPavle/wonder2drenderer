import type { Point } from '../types';

/**
 * Linear interpolation (lerp) operations
 * Pure functions for smooth value transitions
 */
export class Lerp {
    /**
     * Linear interpolation between two numbers
     *
     * @param start - Starting value
     * @param end - Ending value
     * @param t - Interpolation factor (0 = start, 1 = end, 0.5 = halfway)
     * @returns Interpolated value
     */
    static number(start: number, end: number, t: number): number {
        return start + (end - start) * t;
    }

    /**
     * Linear interpolation between two points
     *
     * @param start - Starting point
     * @param end - Ending point
     * @param t - Interpolation factor (0 = start, 1 = end)
     * @returns Interpolated point
     */
    static point(start: Point, end: Point, t: number): Point {
        return {
            x: this.number(start.x, end.x, t),
            y: this.number(start.y, end.y, t)
        };
    }

    /**
     * Clamped linear interpolation (keeps t in range [0, 1])
     *
     * @param start - Starting value
     * @param end - Ending value
     * @param t - Interpolation factor (will be clamped to [0, 1])
     */
    static numberClamped(start: number, end: number, t: number): number {
        const clampedT = Math.max(0, Math.min(1, t));
        return this.number(start, end, clampedT);
    }

    /**
     * Inverse lerp - find t value that produces a given value
     * Returns the interpolation factor that would produce 'value' between start and end
     *
     * @param start - Starting value
     * @param end - Ending value
     * @param value - Target value
     * @returns Interpolation factor (may be outside [0, 1] if value is outside range)
     */
    static inverseLerp(start: number, end: number, value: number): number {
        if (Math.abs(end - start) < 1e-10) {
            return 0; // Avoid division by zero
        }
        return (value - start) / (end - start);
    }

    /**
     * Smooth interpolation using smoothstep function
     * Provides ease-in and ease-out behavior
     *
     * @param start - Starting value
     * @param end - Ending value
     * @param t - Interpolation factor (0 to 1)
     */
    static smoothstep(start: number, end: number, t: number): number {
        const clampedT = Math.max(0, Math.min(1, t));
        const smoothT = clampedT * clampedT * (3 - 2 * clampedT);
        return this.number(start, end, smoothT);
    }

    /**
     * Extra smooth interpolation using smootherstep function
     * Provides smoother ease-in and ease-out than smoothstep
     *
     * @param start - Starting value
     * @param end - Ending value
     * @param t - Interpolation factor (0 to 1)
     */
    static smootherstep(start: number, end: number, t: number): number {
        const clampedT = Math.max(0, Math.min(1, t));
        const smoothT = clampedT * clampedT * clampedT * (clampedT * (clampedT * 6 - 15) + 10);
        return this.number(start, end, smoothT);
    }

    /**
     * Interpolate between multiple values (multi-segment lerp)
     *
     * @param values - Array of values to interpolate between
     * @param t - Global interpolation factor (0 = first value, 1 = last value)
     * @returns Interpolated value
     */
    static multipoint(values: number[], t: number): number {
        if (values.length === 0) return 0;
        if (values.length === 1) return values[0];

        const clampedT = Math.max(0, Math.min(1, t));
        const segmentCount = values.length - 1;
        const scaledT = clampedT * segmentCount;
        const segmentIndex = Math.min(Math.floor(scaledT), segmentCount - 1);
        const segmentT = scaledT - segmentIndex;

        return this.number(values[segmentIndex], values[segmentIndex + 1], segmentT);
    }

    /**
     * Exponential interpolation (faster transition near end)
     *
     * @param start - Starting value
     * @param end - Ending value
     * @param t - Interpolation factor (0 to 1)
     * @param power - Exponential power (2 = quadratic, 3 = cubic, etc.)
     */
    static exponential(start: number, end: number, t: number, power: number = 2): number {
        const clampedT = Math.max(0, Math.min(1, t));
        const expT = Math.pow(clampedT, power);
        return this.number(start, end, expT);
    }

    /**
     * Spring-like interpolation with overshoot
     * Value goes past end point and bounces back
     *
     * @param start - Starting value
     * @param end - Ending value
     * @param t - Interpolation factor (0 to 1)
     * @param overshoot - Amount of overshoot (default: 0.5)
     */
    static spring(start: number, end: number, t: number, overshoot: number = 0.5): number {
        const clampedT = Math.max(0, Math.min(1, t));
        const springT = clampedT * clampedT * ((overshoot + 1) * clampedT - overshoot);
        return this.number(start, end, springT);
    }

    /**
     * Calculate velocity of lerp transition
     * Returns the rate of change at a given point
     *
     * @param start - Starting value
     * @param end - Ending value
     * @param duration - Total duration of transition
     */
    static velocity(start: number, end: number, duration: number): number {
        if (duration === 0) return 0;
        return (end - start) / duration;
    }
}
