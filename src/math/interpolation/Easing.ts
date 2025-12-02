/**
 * Easing functions for animation curves
 * All functions take t in range [0, 1] and return eased value
 * Pure functions - no side effects
 *
 * Naming convention:
 * - In: Slow start, fast end
 * - Out: Fast start, slow end
 * - InOut: Slow start and end, fast middle
 */
export class Easing {
    // ============================================================================
    // Linear
    // ============================================================================

    /**
     * No easing (constant rate)
     */
    static linear(t: number): number {
        return t;
    }

    // ============================================================================
    // Quadratic (power of 2)
    // ============================================================================

    static quadIn(t: number): number {
        return t * t;
    }

    static quadOut(t: number): number {
        return t * (2 - t);
    }

    static quadInOut(t: number): number {
        return t < 0.5 ? 2 * t * t : -1 + (4 - 2 * t) * t;
    }

    // ============================================================================
    // Cubic (power of 3)
    // ============================================================================

    static cubicIn(t: number): number {
        return t * t * t;
    }

    static cubicOut(t: number): number {
        const t1 = t - 1;
        return t1 * t1 * t1 + 1;
    }

    static cubicInOut(t: number): number {
        return t < 0.5 ? 4 * t * t * t : (t - 1) * (2 * t - 2) * (2 * t - 2) + 1;
    }

    // ============================================================================
    // Quartic (power of 4)
    // ============================================================================

    static quartIn(t: number): number {
        return t * t * t * t;
    }

    static quartOut(t: number): number {
        const t1 = t - 1;
        return 1 - t1 * t1 * t1 * t1;
    }

    static quartInOut(t: number): number {
        const t1 = t - 1;
        return t < 0.5 ? 8 * t * t * t * t : 1 - 8 * t1 * t1 * t1 * t1;
    }

    // ============================================================================
    // Quintic (power of 5)
    // ============================================================================

    static quintIn(t: number): number {
        return t * t * t * t * t;
    }

    static quintOut(t: number): number {
        const t1 = t - 1;
        return 1 + t1 * t1 * t1 * t1 * t1;
    }

    static quintInOut(t: number): number {
        const t1 = t - 1;
        return t < 0.5 ? 16 * t * t * t * t * t : 1 + 16 * t1 * t1 * t1 * t1 * t1;
    }

    // ============================================================================
    // Sine
    // ============================================================================

    static sineIn(t: number): number {
        return 1 - Math.cos((t * Math.PI) / 2);
    }

    static sineOut(t: number): number {
        return Math.sin((t * Math.PI) / 2);
    }

    static sineInOut(t: number): number {
        return -(Math.cos(Math.PI * t) - 1) / 2;
    }

    // ============================================================================
    // Exponential
    // ============================================================================

    static expoIn(t: number): number {
        return t === 0 ? 0 : Math.pow(2, 10 * (t - 1));
    }

    static expoOut(t: number): number {
        return t === 1 ? 1 : 1 - Math.pow(2, -10 * t);
    }

    static expoInOut(t: number): number {
        if (t === 0) return 0;
        if (t === 1) return 1;
        if (t < 0.5) return Math.pow(2, 20 * t - 10) / 2;
        return (2 - Math.pow(2, -20 * t + 10)) / 2;
    }

    // ============================================================================
    // Circular
    // ============================================================================

    static circIn(t: number): number {
        return 1 - Math.sqrt(1 - t * t);
    }

    static circOut(t: number): number {
        const t1 = t - 1;
        return Math.sqrt(1 - t1 * t1);
    }

    static circInOut(t: number): number {
        if (t < 0.5) {
            return (1 - Math.sqrt(1 - 4 * t * t)) / 2;
        }
        const t1 = 2 * t - 2;
        return (Math.sqrt(1 - t1 * t1) + 1) / 2;
    }

    // ============================================================================
    // Back (overshoot)
    // ============================================================================

    static backIn(t: number, overshoot: number = 1.70158): number {
        return t * t * ((overshoot + 1) * t - overshoot);
    }

    static backOut(t: number, overshoot: number = 1.70158): number {
        const t1 = t - 1;
        return t1 * t1 * ((overshoot + 1) * t1 + overshoot) + 1;
    }

    static backInOut(t: number, overshoot: number = 1.70158): number {
        const s = overshoot * 1.525;
        const t2 = t * 2;
        if (t2 < 1) {
            return (t2 * t2 * ((s + 1) * t2 - s)) / 2;
        }
        const t3 = t2 - 2;
        return (t3 * t3 * ((s + 1) * t3 + s) + 2) / 2;
    }

    // ============================================================================
    // Elastic (bounce)
    // ============================================================================

    static elasticIn(t: number): number {
        if (t === 0) return 0;
        if (t === 1) return 1;
        return -Math.pow(2, 10 * (t - 1)) * Math.sin((t - 1.1) * 5 * Math.PI);
    }

    static elasticOut(t: number): number {
        if (t === 0) return 0;
        if (t === 1) return 1;
        return Math.pow(2, -10 * t) * Math.sin((t - 0.1) * 5 * Math.PI) + 1;
    }

    static elasticInOut(t: number): number {
        if (t === 0) return 0;
        if (t === 1) return 1;
        const t2 = t * 2;
        if (t2 < 1) {
            return -0.5 * Math.pow(2, 10 * (t2 - 1)) * Math.sin((t2 - 1.1) * 5 * Math.PI);
        }
        return 0.5 * Math.pow(2, -10 * (t2 - 1)) * Math.sin((t2 - 1.1) * 5 * Math.PI) + 1;
    }

    // ============================================================================
    // Bounce
    // ============================================================================

    static bounceOut(t: number): number {
        const n1 = 7.5625;
        const d1 = 2.75;

        if (t < 1 / d1) {
            return n1 * t * t;
        } else if (t < 2 / d1) {
            const t2 = t - 1.5 / d1;
            return n1 * t2 * t2 + 0.75;
        } else if (t < 2.5 / d1) {
            const t2 = t - 2.25 / d1;
            return n1 * t2 * t2 + 0.9375;
        } else {
            const t2 = t - 2.625 / d1;
            return n1 * t2 * t2 + 0.984375;
        }
    }

    static bounceIn(t: number): number {
        return 1 - this.bounceOut(1 - t);
    }

    static bounceInOut(t: number): number {
        return t < 0.5
            ? (1 - this.bounceOut(1 - 2 * t)) / 2
            : (1 + this.bounceOut(2 * t - 1)) / 2;
    }

    // ============================================================================
    // Utility
    // ============================================================================

    /**
     * Apply easing function to a lerp
     *
     * @param start - Starting value
     * @param end - Ending value
     * @param t - Time factor (0 to 1)
     * @param easingFn - Easing function to apply
     */
    static apply(
        start: number,
        end: number,
        t: number,
        easingFn: (t: number) => number
    ): number {
        const easedT = easingFn(Math.max(0, Math.min(1, t)));
        return start + (end - start) * easedT;
    }

    /**
     * Create a custom easing curve using bezier control points
     * Simplified cubic bezier (like CSS cubic-bezier)
     *
     * @param p1 - First control point (0 to 1)
     * @param p2 - Second control point (0 to 1)
     */
    static cubicBezier(p1: number, p2: number): (t: number) => number {
        return (t: number) => {
            const t2 = t * t;
            const t3 = t2 * t;
            const mt = 1 - t;
            const mt2 = mt * mt;

            return 3 * mt2 * t * p1 + 3 * mt * t2 * p2 + t3;
        };
    }
}
