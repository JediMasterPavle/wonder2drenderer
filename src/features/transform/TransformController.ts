import type { Selectable } from '../selection/SelectionManager';
import type { HandleType } from '../../core/interfaces/ITransformable';
import { Clamp } from '../../math/constraints/Clamp';
import { Distance } from '../../math/geometry/Distance';

interface WorldBounds {
    minX: number;
    minY: number;
    maxX: number;
    maxY: number;
}

export class TransformController {
    private dragState = {
        active: false,
        items: [] as Selectable[],
        startPositions: new Map<Selectable, { x: number; y: number }>(),
        dragStartWorld: null as { x: number; y: number } | null
    };

    private resizeState = {
        active: false,
        entity: null as Selectable | null,
        handleType: null as HandleType | null,
        dragStartWorld: null as { x: number; y: number } | null
    };

    private rotateState = {
        active: false,
        entity: null as Selectable | null,
        dragStartWorld: null as { x: number; y: number } | null
    };

    private handleSize = 8;

    public startDrag(items: Selectable[], worldX: number, worldY: number): void {
        this.dragState.active = true;
        this.dragState.items = items;
        this.dragState.dragStartWorld = { x: worldX, y: worldY };

        this.dragState.startPositions.clear();
        for (const item of items) {
            this.dragState.startPositions.set(item, { x: item.x, y: item.y });
        }
    }

    public updateDrag(items: Selectable[], worldX: number, worldY: number, bounds: WorldBounds): void {
        if (!this.dragState.active || !this.dragState.dragStartWorld) return;

        const dx = worldX - this.dragState.dragStartWorld.x;
        const dy = worldY - this.dragState.dragStartWorld.y;

        const newPositions: Map<Selectable, { x: number; y: number }> = new Map();

        for (const item of items) {
            const startPos = this.dragState.startPositions.get(item);
            if (!startPos) continue;

            let newX = startPos.x + dx;
            let newY = startPos.y + dy;

            newPositions.set(item, { x: newX, y: newY });
        }

        let maxDx = dx;
        let maxDy = dy;

        for (const item of items) {
            const newPos = newPositions.get(item);
            const startPos = this.dragState.startPositions.get(item);
            if (!newPos || !startPos) continue;

            const itemBounds = this.getItemBounds(item);

            const constrainedX = this.constrainX(newPos.x, itemBounds, bounds);
            const constrainedY = this.constrainY(newPos.y, itemBounds, bounds);

            const itemDx = constrainedX - startPos.x;
            const itemDy = constrainedY - startPos.y;

            if (Math.abs(itemDx) < Math.abs(maxDx)) {
                maxDx = itemDx;
            }
            if (Math.abs(itemDy) < Math.abs(maxDy)) {
                maxDy = itemDy;
            }
        }

        for (const item of items) {
            const startPos = this.dragState.startPositions.get(item);
            if (!startPos) continue;

            item.x = startPos.x + maxDx;
            item.y = startPos.y + maxDy;
        }
    }

    public endDrag(): void {
        this.dragState.active = false;
        this.dragState.items = [];
        this.dragState.startPositions.clear();
        this.dragState.dragStartWorld = null;
    }

    private getItemBounds(item: Selectable): { minX: number; minY: number; maxX: number; maxY: number } {
        const worldBounds = item.getBounds();

        return {
            minX: worldBounds.minX - item.x,
            minY: worldBounds.minY - item.y,
            maxX: worldBounds.maxX - item.x,
            maxY: worldBounds.maxY - item.y
        };
    }

    private constrainX(x: number, itemBounds: { minX: number; minY: number; maxX: number; maxY: number }, worldBounds: WorldBounds): number {
        const minAllowedX = worldBounds.minX - itemBounds.minX;
        const maxAllowedX = worldBounds.maxX - itemBounds.maxX;
        return Clamp.number(x, minAllowedX, maxAllowedX);
    }

    private constrainY(y: number, itemBounds: { minX: number; minY: number; maxX: number; maxY: number }, worldBounds: WorldBounds): number {
        const minAllowedY = worldBounds.minY - itemBounds.minY;
        const maxAllowedY = worldBounds.maxY - itemBounds.maxY;
        return Clamp.number(y, minAllowedY, maxAllowedY);
    }

    public startResize(entity: Selectable, handleType: HandleType, worldX: number, worldY: number): void {
        this.resizeState.active = true;
        this.resizeState.entity = entity;
        this.resizeState.handleType = handleType;
        this.resizeState.dragStartWorld = { x: worldX, y: worldY };

        entity.startResize(handleType, worldX, worldY);
    }

    public updateResize(worldX: number, worldY: number): void {
        if (!this.resizeState.active || !this.resizeState.entity) return;

        this.resizeState.entity.updateResize(worldX, worldY);
    }

    public endResize(): void {
        if (this.resizeState.entity) {
            this.resizeState.entity.endResize();
        }

        this.resizeState.active = false;
        this.resizeState.entity = null;
        this.resizeState.handleType = null;
        this.resizeState.dragStartWorld = null;
    }

    public startRotate(entity: Selectable, worldX: number, worldY: number): void {
        this.rotateState.active = true;
        this.rotateState.entity = entity;
        this.rotateState.dragStartWorld = { x: worldX, y: worldY };

        entity.startRotate(worldX, worldY);
    }

    public updateRotate(worldX: number, worldY: number): void {
        if (!this.rotateState.active || !this.rotateState.entity) return;

        this.rotateState.entity.updateRotate(worldX, worldY);
    }

    public endRotate(): void {
        if (this.rotateState.entity) {
            this.rotateState.entity.endRotate();
        }

        this.rotateState.active = false;
        this.rotateState.entity = null;
        this.rotateState.dragStartWorld = null;
    }

    // HANDLE METHODS

    public hitTestHandle(worldX: number, worldY: number, entity: Selectable, zoom: number): HandleType | null {
        const handles = entity.getTransformHandles(zoom);
        const threshold = this.handleSize / zoom;

        for (const handle of handles) {
            // Use math library for distance check with threshold
            if (Distance.isWithinThreshold({ x: worldX, y: worldY }, { x: handle.x, y: handle.y }, threshold)) {
                return handle.type;
            }
        }

        return null;
    }

    public isResizing(): boolean {
        return this.resizeState.active;
    }

    public isRotating(): boolean {
        return this.rotateState.active;
    }

    public isTransforming(): boolean {
        return this.dragState.active || this.resizeState.active || this.rotateState.active;
    }
}
