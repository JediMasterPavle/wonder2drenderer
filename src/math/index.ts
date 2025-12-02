/**
 * Universal 2D Math Library
 *
 * A comprehensive collection of pure mathematical operations for 2D graphics,
 * completely decoupled from application-specific logic.
 *
 */

// Type definitions
export type { Point, BoundingBox, Matrix2D, Vector2D } from './types';

// Geometry operations
export { Bounds } from './geometry/Bounds';
export { Distance } from './geometry/Distance';
export { Polygon } from './geometry/Polygon';

// Transform operations
export { Rotation } from './transform/Rotation';
export { Matrix2DUtils } from './transform/Matrix2D';
export { Scale } from './transform/Scale';

// Interpolation operations
export { Lerp } from './interpolation/Lerp';
export { Easing } from './interpolation/Easing';

// Constraint operations
export { Clamp } from './constraints/Clamp';
