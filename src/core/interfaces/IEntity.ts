import type { ISelectable } from './ISelectable';
import type { ITransformable } from './ITransformable';
import type { IRenderable } from './IRenderable';

/**
 * Base interface for all entities in the scene.
 * Combines selection, transformation, and rendering capabilities.
 */
export interface IEntity extends ISelectable, ITransformable, IRenderable {
    /** Discriminator for entity type */
    readonly type: string;

    /** World position X coordinate */
    x: number;

    /** World position Y coordinate */
    y: number;

    /** Update entity state (animation, physics, etc.) */
    update(delta: number): void;
}
