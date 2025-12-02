import type { ISelectable } from './ISelectable';

export type HandleType =
    | 'nw' | 'ne' | 'sw' | 'se'
    | 'n' | 's' | 'e' | 'w'
    | 'rotate';

export interface Handle {
    type: HandleType;
    x: number;
    y: number;
}

export interface ITransformable extends ISelectable {
    // Existing transformation methods
    translate(dx: number, dy: number): void;
    rotate(angle: number, pivotX: number, pivotY: number): void;
    scale(scaleX: number, scaleY: number, pivotX: number, pivotY: number): void;
    getTransformHandles(zoom: number): Handle[];

    // NEW: Entity-specific transformation state management
    // Resize operations
    startResize(handleType: HandleType, worldX: number, worldY: number): void;
    updateResize(worldX: number, worldY: number): void;
    endResize(): void;

    // Rotate operations
    startRotate(worldX: number, worldY: number): void;
    updateRotate(worldX: number, worldY: number): void;
    endRotate(): void;

    // Note: Drag operations use translate() directly, no state management needed
}
