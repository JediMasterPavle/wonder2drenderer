import type { Point } from '../types';

/**
 * Distance calculations for 2D points
 * Pure functions for measuring distances
 */
export class Distance {
    /**
     * Calculate Euclidean distance between two points
     * Uses: sqrt(dx^2 + dy^2)
     */
    static pointToPoint(p1: Point, p2: Point): number {
        const dx = p2.x - p1.x;
        const dy = p2.y - p1.y;
        return Math.sqrt(dx * dx + dy * dy);
    }

    /**
     * Calculate squared distance between two points
     * Faster than pointToPoint() - avoids sqrt() operation
     * Use for distance comparisons where exact value isn't needed
     */
    static pointToPointSquared(p1: Point, p2: Point): number {
        const dx = p2.x - p1.x;
        const dy = p2.y - p1.y;
        return dx * dx + dy * dy;
    }

    /**
     * Test if two points are within a certain distance threshold
     * More efficient than calculating actual distance
     */
    static isWithinThreshold(p1: Point, p2: Point, threshold: number): boolean {
        const thresholdSquared = threshold * threshold;
        return this.pointToPointSquared(p1, p2) <= thresholdSquared;
    }

    /**
     * Calculate Manhattan distance (taxicab geometry)
     * Uses: |dx| + |dy|
     * Useful for grid-based movement
     */
    static manhattan(p1: Point, p2: Point): number {
        return Math.abs(p2.x - p1.x) + Math.abs(p2.y - p1.y);
    }

    /**
     * Calculate Chebyshev distance (chessboard distance)
     * Uses: max(|dx|, |dy|)
     * Useful for grid-based diagonal movement
     */
    static chebyshev(p1: Point, p2: Point): number {
        return Math.max(Math.abs(p2.x - p1.x), Math.abs(p2.y - p1.y));
    }

    /**
     * Find the closest point among an array of candidates
     * Returns null if candidates array is empty
     */
    static findClosest(target: Point, candidates: Point[]): Point | null {
        if (candidates.length === 0) return null;

        let closest = candidates[0];
        let minDistSquared = this.pointToPointSquared(target, closest);

        for (let i = 1; i < candidates.length; i++) {
            const distSquared = this.pointToPointSquared(target, candidates[i]);
            if (distSquared < minDistSquared) {
                minDistSquared = distSquared;
                closest = candidates[i];
            }
        }

        return closest;
    }

    /**
     * Calculate Euclidean distance from component values (dx, dy)
     * Useful when you already have the delta values
     * Uses: sqrt(dx² + dy²)
     */
    static fromComponents(dx: number, dy: number): number {
        return Math.sqrt(dx * dx + dy * dy);
    }

    /**
     * Calculate diagonal distance (for rectangles/boxes)
     * Given width and height, returns diagonal length
     */
    static diagonal(width: number, height: number): number {
        return Math.sqrt(width * width + height * height);
    }
}
