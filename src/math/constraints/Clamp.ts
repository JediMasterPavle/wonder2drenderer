import type { Point, BoundingBox } from '../types';

/**
 * Value constraint and clamping operations
 * Pure functions for keeping values within bounds
 */
export class Clamp {
    /**
     * Clamp a number between min and max
     *
     * @param value - Value to clamp
     * @param min - Minimum allowed value
     * @param max - Maximum allowed value
     */
    static number(value: number, min: number, max: number): number {
        return Math.max(min, Math.min(max, value));
    }

    /**
     * Clamp a point within a bounding box
     *
     * @param point - Point to clamp
     * @param bounds - Bounding box to clamp within
     */
    static point(point: Point, bounds: BoundingBox): Point {
        return {
            x: this.number(point.x, bounds.minX, bounds.maxX),
            y: this.number(point.y, bounds.minY, bounds.maxY)
        };
    }

    /**
     * Clamp each component of a point independently
     *
     * @param point - Point to clamp
     * @param minX - Minimum X value
     * @param maxX - Maximum X value
     * @param minY - Minimum Y value
     * @param maxY - Maximum Y value
     */
    static pointXY(
        point: Point,
        minX: number,
        maxX: number,
        minY: number,
        maxY: number
    ): Point {
        return {
            x: this.number(point.x, minX, maxX),
            y: this.number(point.y, minY, maxY)
        };
    }

    /**
     * Clamp a bounding box within another bounding box
     * Ensures inner box doesn't extend beyond outer box
     *
     * @param inner - Inner bounding box to clamp
     * @param outer - Outer bounding box (constraint)
     */
    static bounds(inner: BoundingBox, outer: BoundingBox): BoundingBox {
        const width = inner.maxX - inner.minX;
        const height = inner.maxY - inner.minY;

        let minX = this.number(inner.minX, outer.minX, outer.maxX - width);
        let minY = this.number(inner.minY, outer.minY, outer.maxY - height);

        return {
            minX,
            maxX: minX + width,
            minY,
            maxY: minY + height
        };
    }

    /**
     * Wrap a value within a range (modulo-like behavior)
     * Value loops back when exceeding bounds
     *
     * @param value - Value to wrap
     * @param min - Minimum value
     * @param max - Maximum value
     */
    static wrap(value: number, min: number, max: number): number {
        const range = max - min;
        if (range === 0) return min;

        let wrapped = value;
        while (wrapped < min) wrapped += range;
        while (wrapped >= max) wrapped -= range;

        return wrapped;
    }

    /**
     * Wrap angle to range [0, 2π]
     *
     * @param angle - Angle in radians
     */
    static wrapAngle(angle: number): number {
        return this.wrap(angle, 0, 2 * Math.PI);
    }

    /**
     * Wrap angle to range [-π, π]
     *
     * @param angle - Angle in radians
     */
    static wrapAngleSigned(angle: number): number {
        return this.wrap(angle + Math.PI, 0, 2 * Math.PI) - Math.PI;
    }

    /**
     * Snap value to nearest grid point
     *
     * @param value - Value to snap
     * @param gridSize - Size of grid cells
     * @param offset - Grid offset (default: 0)
     */
    static snapToGrid(value: number, gridSize: number, offset: number = 0): number {
        if (gridSize === 0) return value;
        return Math.round((value - offset) / gridSize) * gridSize + offset;
    }

    /**
     * Snap point to nearest grid point
     *
     * @param point - Point to snap
     * @param gridSize - Size of grid cells
     * @param offset - Grid offset point (default: origin)
     */
    static snapPointToGrid(
        point: Point,
        gridSize: number,
        offset: Point = { x: 0, y: 0 }
    ): Point {
        return {
            x: this.snapToGrid(point.x, gridSize, offset.x),
            y: this.snapToGrid(point.y, gridSize, offset.y)
        };
    }

    /**
     * Snap value to nearest value in array of allowed values
     * Returns closest allowed value
     *
     * @param value - Value to snap
     * @param allowedValues - Array of allowed values
     */
    static snapToValues(value: number, allowedValues: number[]): number {
        if (allowedValues.length === 0) return value;

        let closest = allowedValues[0];
        let minDist = Math.abs(value - closest);

        for (let i = 1; i < allowedValues.length; i++) {
            const dist = Math.abs(value - allowedValues[i]);
            if (dist < minDist) {
                minDist = dist;
                closest = allowedValues[i];
            }
        }

        return closest;
    }

    /**
     * Test if value is within range (inclusive)
     *
     * @param value - Value to test
     * @param min - Minimum value
     * @param max - Maximum value
     */
    static isInRange(value: number, min: number, max: number): boolean {
        return value >= min && value <= max;
    }

    /**
     * Test if point is within bounding box (inclusive)
     *
     * @param point - Point to test
     * @param bounds - Bounding box
     */
    static isPointInBounds(point: Point, bounds: BoundingBox): boolean {
        return (
            point.x >= bounds.minX &&
            point.x <= bounds.maxX &&
            point.y >= bounds.minY &&
            point.y <= bounds.maxY
        );
    }

    /**
     * Normalize value from range to [0, 1]
     *
     * @param value - Value to normalize
     * @param min - Minimum of range
     * @param max - Maximum of range
     */
    static normalize(value: number, min: number, max: number): number {
        if (max === min) return 0;
        return (value - min) / (max - min);
    }

    /**
     * Denormalize value from [0, 1] to range
     *
     * @param normalized - Normalized value (0 to 1)
     * @param min - Minimum of target range
     * @param max - Maximum of target range
     */
    static denormalize(normalized: number, min: number, max: number): number {
        return min + normalized * (max - min);
    }

    /**
     * Remap value from one range to another
     *
     * @param value - Value to remap
     * @param fromMin - Source range minimum
     * @param fromMax - Source range maximum
     * @param toMin - Target range minimum
     * @param toMax - Target range maximum
     * @param clamp - Whether to clamp result to target range (default: false)
     */
    static remap(
        value: number,
        fromMin: number,
        fromMax: number,
        toMin: number,
        toMax: number,
        clamp: boolean = false
    ): number {
        const normalized = this.normalize(value, fromMin, fromMax);
        const remapped = this.denormalize(normalized, toMin, toMax);
        return clamp ? this.number(remapped, toMin, toMax) : remapped;
    }

    /**
     * Apply deadzone to value
     * Values within deadzone radius are set to 0
     *
     * @param value - Input value
     * @param deadzone - Deadzone radius
     */
    static deadzone(value: number, deadzone: number): number {
        return Math.abs(value) < deadzone ? 0 : value;
    }

    /**
     * Apply deadzone and normalize remaining range
     * Smoothly transitions from 0 outside deadzone
     *
     * @param value - Input value
     * @param deadzone - Deadzone radius
     * @param max - Maximum value (default: 1)
     */
    static deadzoneNormalized(value: number, deadzone: number, max: number = 1): number {
        const abs = Math.abs(value);
        if (abs < deadzone) return 0;

        const sign = value >= 0 ? 1 : -1;
        const normalized = (abs - deadzone) / (max - deadzone);
        return sign * this.number(normalized, 0, 1);
    }
}
