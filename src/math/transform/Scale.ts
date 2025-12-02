import type { Point, BoundingBox } from '../types';

/**
 * Scaling operations for 2D geometry
 * Pure functions for scaling points and shapes
 */
export class Scale {
    /**
     * Scale a point relative to an origin
     *
     * @param point - Point to scale
     * @param origin - Origin point (scale center)
     * @param scaleX - Horizontal scale factor
     * @param scaleY - Vertical scale factor (defaults to scaleX for uniform scaling)
     */
    static scalePoint(
        point: Point,
        origin: Point,
        scaleX: number,
        scaleY: number = scaleX
    ): Point {
        return {
            x: origin.x + (point.x - origin.x) * scaleX,
            y: origin.y + (point.y - origin.y) * scaleY
        };
    }

    /**
     * Scale multiple points relative to an origin
     *
     * @param points - Array of points to scale
     * @param origin - Origin point (scale center)
     * @param scaleX - Horizontal scale factor
     * @param scaleY - Vertical scale factor (defaults to scaleX for uniform scaling)
     */
    static scalePoints(
        points: Point[],
        origin: Point,
        scaleX: number,
        scaleY: number = scaleX
    ): Point[] {
        return points.map(point => this.scalePoint(point, origin, scaleX, scaleY));
    }

    /**
     * Scale a bounding box relative to an origin
     *
     * @param bounds - Bounding box to scale
     * @param origin - Origin point (scale center)
     * @param scaleX - Horizontal scale factor
     * @param scaleY - Vertical scale factor (defaults to scaleX for uniform scaling)
     */
    static scaleBounds(
        bounds: BoundingBox,
        origin: Point,
        scaleX: number,
        scaleY: number = scaleX
    ): BoundingBox {
        const minX = origin.x + (bounds.minX - origin.x) * scaleX;
        const maxX = origin.x + (bounds.maxX - origin.x) * scaleX;
        const minY = origin.y + (bounds.minY - origin.y) * scaleY;
        const maxY = origin.y + (bounds.maxY - origin.y) * scaleY;

        // Ensure min/max are in correct order (handles negative scale)
        return {
            minX: Math.min(minX, maxX),
            maxX: Math.max(minX, maxX),
            minY: Math.min(minY, maxY),
            maxY: Math.max(minY, maxY)
        };
    }

    /**
     * Calculate scale factor to fit source bounds into target bounds
     * Maintains aspect ratio
     *
     * @param source - Source bounding box
     * @param target - Target bounding box
     * @param contain - If true, fits inside. If false, covers target (may overflow)
     */
    static calculateFitScale(
        source: BoundingBox,
        target: BoundingBox,
        contain: boolean = true
    ): number {
        const sourceWidth = source.maxX - source.minX;
        const sourceHeight = source.maxY - source.minY;
        const targetWidth = target.maxX - target.minX;
        const targetHeight = target.maxY - target.minY;

        if (sourceWidth === 0 || sourceHeight === 0) return 1;

        const scaleX = targetWidth / sourceWidth;
        const scaleY = targetHeight / sourceHeight;

        return contain ? Math.min(scaleX, scaleY) : Math.max(scaleX, scaleY);
    }

    /**
     * Scale value from one range to another
     * Useful for mapping between coordinate systems
     *
     * @param value - Value to scale
     * @param fromMin - Source range minimum
     * @param fromMax - Source range maximum
     * @param toMin - Target range minimum
     * @param toMax - Target range maximum
     */
    static mapRange(
        value: number,
        fromMin: number,
        fromMax: number,
        toMin: number,
        toMax: number
    ): number {
        const normalized = (value - fromMin) / (fromMax - fromMin);
        return toMin + normalized * (toMax - toMin);
    }

    /**
     * Clamp scale factor to prevent extreme values
     *
     * @param scale - Scale factor to clamp
     * @param min - Minimum allowed scale (default: 0.01)
     * @param max - Maximum allowed scale (default: 100)
     */
    static clampScale(scale: number, min: number = 0.01, max: number = 100): number {
        return Math.max(min, Math.min(max, scale));
    }

    /**
     * Test if scale is uniform (scaleX equals scaleY)
     *
     * @param scaleX - Horizontal scale factor
     * @param scaleY - Vertical scale factor
     * @param epsilon - Tolerance for floating point comparison (default: 0.0001)
     */
    static isUniform(scaleX: number, scaleY: number, epsilon: number = 0.0001): boolean {
        return Math.abs(scaleX - scaleY) < epsilon;
    }

    /**
     * Combine two scale factors (multiply)
     */
    static combine(scale1: Point, scale2: Point): Point {
        return {
            x: scale1.x * scale2.x,
            y: scale1.y * scale2.y
        };
    }

    /**
     * Invert a scale factor
     * Returns { x: 1/scaleX, y: 1/scaleY }
     * Clamps to prevent division by zero
     */
    static invert(scale: Point, epsilon: number = 0.0001): Point {
        return {
            x: Math.abs(scale.x) < epsilon ? 1 : 1 / scale.x,
            y: Math.abs(scale.y) < epsilon ? 1 : 1 / scale.y
        };
    }
}
