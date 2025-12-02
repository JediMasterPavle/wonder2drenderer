import type { Matrix2D, Point } from '../types';

/**
 * 2D transformation matrix operations
 * Pure functions for creating and manipulating affine transformation matrices
 *
 * Matrix format:
 * | a  c  tx |
 * | b  d  ty |
 * | 0  0  1  |
 */
export class Matrix2DUtils {
    /**
     * Create an identity matrix (no transformation)
     */
    static identity(): Matrix2D {
        return { a: 1, b: 0, c: 0, d: 1, tx: 0, ty: 0 };
    }

    /**
     * Create a translation matrix
     */
    static translation(x: number, y: number): Matrix2D {
        return { a: 1, b: 0, c: 0, d: 1, tx: x, ty: y };
    }

    /**
     * Create a rotation matrix
     * @param angle - Rotation angle in radians
     */
    static rotation(angle: number): Matrix2D {
        const cos = Math.cos(angle);
        const sin = Math.sin(angle);
        return { a: cos, b: sin, c: -sin, d: cos, tx: 0, ty: 0 };
    }

    /**
     * Create a uniform scale matrix
     */
    static scale(sx: number, sy: number = sx): Matrix2D {
        return { a: sx, b: 0, c: 0, d: sy, tx: 0, ty: 0 };
    }

    /**
     * Multiply two matrices (combine transformations)
     * Result = m1 * m2
     */
    static multiply(m1: Matrix2D, m2: Matrix2D): Matrix2D {
        return {
            a: m1.a * m2.a + m1.c * m2.b,
            b: m1.b * m2.a + m1.d * m2.b,
            c: m1.a * m2.c + m1.c * m2.d,
            d: m1.b * m2.c + m1.d * m2.d,
            tx: m1.a * m2.tx + m1.c * m2.ty + m1.tx,
            ty: m1.b * m2.tx + m1.d * m2.ty + m1.ty
        };
    }

    /**
     * Transform a point by a matrix
     */
    static transformPoint(matrix: Matrix2D, point: Point): Point {
        return {
            x: matrix.a * point.x + matrix.c * point.y + matrix.tx,
            y: matrix.b * point.x + matrix.d * point.y + matrix.ty
        };
    }

    /**
     * Transform multiple points by a matrix
     */
    static transformPoints(matrix: Matrix2D, points: Point[]): Point[] {
        return points.map(point => this.transformPoint(matrix, point));
    }

    /**
     * Invert a matrix
     * Returns null if matrix is not invertible (determinant = 0)
     */
    static invert(matrix: Matrix2D): Matrix2D | null {
        const det = matrix.a * matrix.d - matrix.b * matrix.c;

        if (Math.abs(det) < 1e-10) {
            return null; // Matrix is not invertible
        }

        const invDet = 1 / det;

        return {
            a: matrix.d * invDet,
            b: -matrix.b * invDet,
            c: -matrix.c * invDet,
            d: matrix.a * invDet,
            tx: (matrix.c * matrix.ty - matrix.d * matrix.tx) * invDet,
            ty: (matrix.b * matrix.tx - matrix.a * matrix.ty) * invDet
        };
    }

    /**
     * Calculate determinant of matrix
     * Represents the scale factor of the transformation
     */
    static determinant(matrix: Matrix2D): number {
        return matrix.a * matrix.d - matrix.b * matrix.c;
    }

    /**
     * Extract rotation angle from matrix (in radians)
     * Assumes matrix contains rotation (may give incorrect results for skewed matrices)
     */
    static getRotation(matrix: Matrix2D): number {
        return Math.atan2(matrix.b, matrix.a);
    }

    /**
     * Extract scale from matrix
     * Returns { x: scaleX, y: scaleY }
     */
    static getScale(matrix: Matrix2D): Point {
        const scaleX = Math.sqrt(matrix.a * matrix.a + matrix.b * matrix.b);
        const scaleY = Math.sqrt(matrix.c * matrix.c + matrix.d * matrix.d);
        return { x: scaleX, y: scaleY };
    }

    /**
     * Extract translation from matrix
     */
    static getTranslation(matrix: Matrix2D): Point {
        return { x: matrix.tx, y: matrix.ty };
    }

    /**
     * Create a composite transformation matrix
     * Order: translate → rotate → scale
     */
    static compose(
        translation: Point,
        rotation: number,
        scale: Point
    ): Matrix2D {
        const cos = Math.cos(rotation);
        const sin = Math.sin(rotation);

        return {
            a: cos * scale.x,
            b: sin * scale.x,
            c: -sin * scale.y,
            d: cos * scale.y,
            tx: translation.x,
            ty: translation.y
        };
    }

    /**
     * Clone a matrix
     */
    static clone(matrix: Matrix2D): Matrix2D {
        return { ...matrix };
    }
}
