import type { Point } from '../types';

/**
 * Point arithmetic and vector operations
 * Pure functions for 2D point/vector math
 */
export class PointMath {
    /**
     * Add two points (vector addition)
     * Returns p1 + p2
     */
    static add(p1: Point, p2: Point): Point {
        return {
            x: p1.x + p2.x,
            y: p1.y + p2.y
        };
    }

    /**
     * Subtract two points (vector subtraction)
     * Returns p1 - p2
     */
    static subtract(p1: Point, p2: Point): Point {
        return {
            x: p1.x - p2.x,
            y: p1.y - p2.y
        };
    }

    /**
     * Translate a point by an offset
     * Equivalent to add(point, offset)
     */
    static translate(point: Point, offset: Point): Point {
        return this.add(point, offset);
    }

    /**
     * Create an offset vector from two points
     * Returns the vector from 'from' to 'to'
     */
    static offset(from: Point, to: Point): Point {
        return this.subtract(to, from);
    }

    /**
     * Apply a 2D translation to a point
     * Adds (dx, dy) to the point
     */
    static translateByComponents(point: Point, dx: number, dy: number): Point {
        return {
            x: point.x + dx,
            y: point.y + dy
        };
    }

    /**
     * Scale a point by scalar values
     * Multiplies point coordinates by scalar factors
     */
    static scale(point: Point, scaleX: number, scaleY: number = scaleX): Point {
        return {
            x: point.x * scaleX,
            y: point.y * scaleY
        };
    }
}
