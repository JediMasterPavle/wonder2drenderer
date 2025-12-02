import type { Point } from '../types';

/**
 * 2D rotation operations
 * Pure functions for rotating points and calculating angles
 * All angles are in radians
 */
export class Rotation {
    /**
     * Rotate a single point around a center point
     *
     * @param point - Point to rotate
     * @param center - Center of rotation
     * @param angle - Rotation angle in radians (positive = counterclockwise)
     */
    static rotatePoint(point: Point, center: Point, angle: number): Point {
        const cos = Math.cos(angle);
        const sin = Math.sin(angle);

        // Translate to origin
        const relX = point.x - center.x;
        const relY = point.y - center.y;

        // Rotate
        const rotX = relX * cos - relY * sin;
        const rotY = relX * sin + relY * cos;

        // Translate back
        return {
            x: rotX + center.x,
            y: rotY + center.y
        };
    }

    /**
     * Rotate multiple points around a center point
     *
     * @param points - Array of points to rotate
     * @param center - Center of rotation
     * @param angle - Rotation angle in radians (positive = counterclockwise)
     */
    static rotatePoints(points: Point[], center: Point, angle: number): Point[] {
        const cos = Math.cos(angle);
        const sin = Math.sin(angle);

        return points.map(point => {
            const relX = point.x - center.x;
            const relY = point.y - center.y;

            const rotX = relX * cos - relY * sin;
            const rotY = relX * sin + relY * cos;

            return {
                x: rotX + center.x,
                y: rotY + center.y
            };
        });
    }

    /**
     * Calculate angle from center to point
     * Returns angle in radians in range [-PI, PI]
     *
     * @param point - Target point
     * @param center - Center point
     */
    static getAngle(point: Point, center: Point): number {
        return Math.atan2(point.y - center.y, point.x - center.x);
    }

    /**
     * Calculate angle between two points relative to a center
     * Returns the angular difference in radians
     *
     * @param from - Starting point
     * @param to - Ending point
     * @param center - Center point
     */
    static getAngleBetween(from: Point, to: Point, center: Point): number {
        const angle1 = this.getAngle(from, center);
        const angle2 = this.getAngle(to, center);
        return this.normalizeAngle(angle2 - angle1);
    }

    /**
     * Normalize angle to range [-PI, PI]
     *
     * @param angle - Angle in radians
     */
    static normalizeAngle(angle: number): number {
        while (angle > Math.PI) angle -= 2 * Math.PI;
        while (angle < -Math.PI) angle += 2 * Math.PI;
        return angle;
    }

    /**
     * Convert degrees to radians
     */
    static toRadians(degrees: number): number {
        return (degrees * Math.PI) / 180;
    }

    /**
     * Convert radians to degrees
     */
    static toDegrees(radians: number): number {
        return (radians * 180) / Math.PI;
    }

    /**
     * Calculate the shortest angular distance between two angles
     * Returns value in range [-PI, PI]
     *
     * @param from - Starting angle in radians
     * @param to - Target angle in radians
     */
    static shortestAngleDist(from: number, to: number): number {
        const diff = this.normalizeAngle(to - from);
        return diff;
    }

    /**
     * Rotate a direction vector by an angle
     * Does not preserve magnitude - input should be normalized if needed
     *
     * @param vector - Direction vector
     * @param angle - Rotation angle in radians
     */
    static rotateVector(vector: Point, angle: number): Point {
        const cos = Math.cos(angle);
        const sin = Math.sin(angle);

        return {
            x: vector.x * cos - vector.y * sin,
            y: vector.x * sin + vector.y * cos
        };
    }

    /**
     * Inverse rotate a point (rotate backwards)
     * Equivalent to rotating by -angle
     *
     * @param point - Point to inverse rotate
     * @param center - Center of rotation
     * @param angle - Original rotation angle in radians
     */
    static inverseRotatePoint(point: Point, center: Point, angle: number): Point {
        return this.rotatePoint(point, center, -angle);
    }

    /**
     * Inverse rotate multiple points (rotate backwards)
     *
     * @param points - Array of points to inverse rotate
     * @param center - Center of rotation
     * @param angle - Original rotation angle in radians
     */
    static inverseRotatePoints(points: Point[], center: Point, angle: number): Point[] {
        return this.rotatePoints(points, center, -angle);
    }

    /**
     * Transform a delta vector from world space to local (rotated) space
     * Useful for converting mouse drag deltas when objects are rotated
     *
     * @param delta - Delta vector in world space (dx, dy)
     * @param angle - Rotation angle of the local space in radians
     */
    static worldDeltaToLocal(delta: Point, angle: number): Point {
        // To convert to local space, we rotate backwards (-angle)
        const cos = Math.cos(-angle);
        const sin = Math.sin(-angle);

        return {
            x: delta.x * cos - delta.y * sin,
            y: delta.x * sin + delta.y * cos
        };
    }

    /**
     * Transform a delta vector from local (rotated) space to world space
     *
     * @param delta - Delta vector in local space
     * @param angle - Rotation angle of the local space in radians
     */
    static localDeltaToWorld(delta: Point, angle: number): Point {
        const cos = Math.cos(angle);
        const sin = Math.sin(angle);

        return {
            x: delta.x * cos - delta.y * sin,
            y: delta.x * sin + delta.y * cos
        };
    }

    /**
     * Get precomputed sin/cos values for a rotation angle
     * Useful when applying the same rotation multiple times
     *
     * @param angle - Rotation angle in radians
     */
    static getRotationMatrix(angle: number): { cos: number; sin: number } {
        return {
            cos: Math.cos(angle),
            sin: Math.sin(angle)
        };
    }

    /**
     * Apply a precomputed rotation matrix to a point relative to a center
     *
     * @param point - Point to rotate
     * @param center - Center of rotation
     * @param matrix - Precomputed rotation matrix {cos, sin}
     */
    static applyRotationMatrix(point: Point, center: Point, matrix: { cos: number; sin: number }): Point {
        const relX = point.x - center.x;
        const relY = point.y - center.y;

        const rotX = relX * matrix.cos - relY * matrix.sin;
        const rotY = relX * matrix.sin + relY * matrix.cos;

        return {
            x: rotX + center.x,
            y: rotY + center.y
        };
    }
}
