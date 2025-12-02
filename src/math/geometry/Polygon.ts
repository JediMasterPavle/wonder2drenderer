import type { Point, BoundingBox } from '../types';

/**
 * Polygon geometry operations
 * Pure functions for polygon calculations
 */
export class Polygon {
    /**
     * Test if a point is inside a polygon using ray casting algorithm
     * Works for both convex and concave polygons
     */
    static containsPoint(vertices: Point[], point: Point): boolean {
        let inside = false;
        const n = vertices.length;

        for (let i = 0, j = n - 1; i < n; j = i++) {
            const xi = vertices[i].x;
            const yi = vertices[i].y;
            const xj = vertices[j].x;
            const yj = vertices[j].y;

            const intersect =
                yi > point.y !== yj > point.y &&
                point.x < ((xj - xi) * (point.y - yi)) / (yj - yi) + xi;

            if (intersect) inside = !inside;
        }

        return inside;
    }

    /**
     * Calculate the centroid (geometric center) of a polygon
     * Returns origin (0,0) for empty polygon
     */
    static getCentroid(vertices: Point[]): Point {
        if (vertices.length === 0) {
            return { x: 0, y: 0 };
        }

        let sumX = 0;
        let sumY = 0;

        for (const vertex of vertices) {
            sumX += vertex.x;
            sumY += vertex.y;
        }

        return {
            x: sumX / vertices.length,
            y: sumY / vertices.length
        };
    }

    /**
     * Calculate the area of a polygon using the shoelace formula
     * Returns absolute area value (always positive)
     */
    static getArea(vertices: Point[]): number {
        if (vertices.length < 3) return 0;

        let area = 0;
        const n = vertices.length;

        for (let i = 0; i < n; i++) {
            const j = (i + 1) % n;
            area += vertices[i].x * vertices[j].y;
            area -= vertices[j].x * vertices[i].y;
        }

        return Math.abs(area / 2);
    }

    /**
     * Calculate the perimeter of a polygon
     */
    static getPerimeter(vertices: Point[]): number {
        if (vertices.length < 2) return 0;

        let perimeter = 0;
        const n = vertices.length;

        for (let i = 0; i < n; i++) {
            const j = (i + 1) % n;
            const dx = vertices[j].x - vertices[i].x;
            const dy = vertices[j].y - vertices[i].y;
            perimeter += Math.sqrt(dx * dx + dy * dy);
        }

        return perimeter;
    }

    /**
     * Test if a polygon is convex
     * Returns true if all interior angles are less than 180 degrees
     */
    static isConvex(vertices: Point[]): boolean {
        if (vertices.length < 3) return false;

        let sign = 0;
        const n = vertices.length;

        for (let i = 0; i < n; i++) {
            const p1 = vertices[i];
            const p2 = vertices[(i + 1) % n];
            const p3 = vertices[(i + 2) % n];

            const cross =
                (p2.x - p1.x) * (p3.y - p2.y) - (p2.y - p1.y) * (p3.x - p2.x);

            if (cross !== 0) {
                const currentSign = cross > 0 ? 1 : -1;
                if (sign === 0) {
                    sign = currentSign;
                } else if (sign !== currentSign) {
                    return false;
                }
            }
        }

        return true;
    }

    /**
     * Calculate bounding box for polygon vertices
     */
    static getBounds(vertices: Point[]): BoundingBox {
        if (vertices.length === 0) {
            return { minX: 0, maxX: 0, minY: 0, maxY: 0 };
        }

        let minX = Infinity;
        let maxX = -Infinity;
        let minY = Infinity;
        let maxY = -Infinity;

        for (const vertex of vertices) {
            minX = Math.min(minX, vertex.x);
            maxX = Math.max(maxX, vertex.x);
            minY = Math.min(minY, vertex.y);
            maxY = Math.max(maxY, vertex.y);
        }

        return { minX, maxX, minY, maxY };
    }

    /**
     * Reverse the order of polygon vertices
     * Useful for changing polygon winding direction
     */
    static reverse(vertices: Point[]): Point[] {
        return [...vertices].reverse();
    }
}
