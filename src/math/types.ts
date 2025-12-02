/**
 * Universal type definitions for 2D math operations
 * These types are application-agnostic and can be used in any 2D context
 */

/**
 * 2D point in space
 */
export interface Point {
    x: number;
    y: number;
}

/**
 * Axis-aligned bounding box (AABB)
 */
export interface BoundingBox {
    minX: number;
    maxX: number;
    minY: number;
    maxY: number;
}

/**
 * 2D transformation matrix
 * Represents affine transformations (rotation, scale, translation, skew)
 *
 * Matrix format:
 * | a  c  tx |
 * | b  d  ty |
 * | 0  0  1  |
 */
export interface Matrix2D {
    a: number;  // scaleX / cos(rotation)
    b: number;  // skewY / sin(rotation)
    c: number;  // skewX / -sin(rotation)
    d: number;  // scaleY / cos(rotation)
    tx: number; // translateX
    ty: number; // translateY
}

/**
 * 2D vector
 * Can represent direction, velocity, or displacement
 */
export interface Vector2D {
    x: number;
    y: number;
}
