import type { Point, BoundingBox } from '../types';

/**
 * Axis-aligned bounding box (AABB) operations
 * Pure functions for calculating and testing bounding boxes
 */
export class Bounds {
    /**
     * Calculate bounding box from array of points
     * Returns a box with all zeros if points array is empty
     */
    static calculate(points: Point[]): BoundingBox {
        if (points.length === 0) {
            return { minX: 0, maxX: 0, minY: 0, maxY: 0 };
        }

        let minX = Infinity;
        let maxX = -Infinity;
        let minY = Infinity;
        let maxY = -Infinity;

        for (const point of points) {
            minX = Math.min(minX, point.x);
            maxX = Math.max(maxX, point.x);
            minY = Math.min(minY, point.y);
            maxY = Math.max(maxY, point.y);
        }

        return { minX, maxX, minY, maxY };
    }

    /**
     * Test if two bounding boxes intersect
     * Uses AABB collision detection
     */
    static intersect(box1: BoundingBox, box2: BoundingBox): boolean {
        return !(
            box1.maxX < box2.minX ||
            box1.minX > box2.maxX ||
            box1.maxY < box2.minY ||
            box1.minY > box2.maxY
        );
    }

    /**
     * Test if a point is inside a bounding box
     * Inclusive test (points on edges are considered inside)
     */
    static containsPoint(bounds: BoundingBox, point: Point): boolean {
        return (
            point.x >= bounds.minX &&
            point.x <= bounds.maxX &&
            point.y >= bounds.minY &&
            point.y <= bounds.maxY
        );
    }

    /**
     * Calculate the union of two bounding boxes
     * Returns the smallest box that contains both inputs
     */
    static union(box1: BoundingBox, box2: BoundingBox): BoundingBox {
        return {
            minX: Math.min(box1.minX, box2.minX),
            maxX: Math.max(box1.maxX, box2.maxX),
            minY: Math.min(box1.minY, box2.minY),
            maxY: Math.max(box1.maxY, box2.maxY)
        };
    }

    /**
     * Get width of bounding box
     */
    static getWidth(bounds: BoundingBox): number {
        return bounds.maxX - bounds.minX;
    }

    /**
     * Get height of bounding box
     */
    static getHeight(bounds: BoundingBox): number {
        return bounds.maxY - bounds.minY;
    }

    /**
     * Get center point of bounding box
     */
    static getCenter(bounds: BoundingBox): Point {
        return {
            x: (bounds.minX + bounds.maxX) / 2,
            y: (bounds.minY + bounds.maxY) / 2
        };
    }

    /**
     * Expand bounding box by a margin in all directions
     */
    static expand(bounds: BoundingBox, margin: number): BoundingBox {
        return {
            minX: bounds.minX - margin,
            maxX: bounds.maxX + margin,
            minY: bounds.minY - margin,
            maxY: bounds.maxY + margin
        };
    }

    /**
     * Test if box1 completely contains box2
     */
    static contains(box1: BoundingBox, box2: BoundingBox): boolean {
        return (
            box2.minX >= box1.minX &&
            box2.maxX <= box1.maxX &&
            box2.minY >= box1.minY &&
            box2.maxY <= box1.maxY
        );
    }

    /**
     * Get area of bounding box
     */
    static getArea(bounds: BoundingBox): number {
        return this.getWidth(bounds) * this.getHeight(bounds);
    }
}
