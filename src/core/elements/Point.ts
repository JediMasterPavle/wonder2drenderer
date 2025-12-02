import type { IEntity } from '../interfaces/IEntity';
import type * as PIXI from 'pixi.js';
import type { Camera } from '../../camera/Camera';
import type { Handle, HandleType } from '../interfaces/ITransformable';
import { Distance } from '../../math/geometry/Distance';

let pointIdCounter = 0;

export class Point implements IEntity {
    public readonly id: string = `point-${pointIdCounter++}`;
    public readonly type = 'point' as const;

    public x: number;
    public y: number;
    public vx = 0;
    public vy = 0;

    constructor(x: number, y: number) {
        this.x = x;
        this.y = y;
    }

    update(delta: number) {
        this.x += this.vx * delta;
        this.y += this.vy * delta;
    }

    containsPoint(worldX: number, worldY: number): boolean {
        const threshold = 15;
        return Distance.isWithinThreshold({ x: this.x, y: this.y }, { x: worldX, y: worldY }, threshold);
    }

    getBounds(): { minX: number; minY: number; maxX: number; maxY: number; width: number; height: number } {
        const radius = 5;
        return {
            minX: this.x - radius,
            minY: this.y - radius,
            maxX: this.x + radius,
            maxY: this.y + radius,
            width: radius * 2,
            height: radius * 2
        };
    }

    getWorldTransform(): { tx: number; ty: number; rot: number } {
        return { tx: this.x, ty: this.y, rot: 0 };
    }

    translate(dx: number, dy: number): void {
        this.x += dx;
        this.y += dy;
    }

    rotate(_angle: number, _pivotX: number, _pivotY: number): void {}

    scale(_scaleX: number, _scaleY: number, _pivotX: number, _pivotY: number): void {}

    getTransformHandles(_zoom: number): Handle[] {
        return [];
    }

    startResize(_handleType: HandleType, _worldX: number, _worldY: number): void {}

    updateResize(_worldX: number, _worldY: number): void {}

    endResize(): void {}

    startRotate(_worldX: number, _worldY: number): void {}

    updateRotate(_worldX: number, _worldY: number): void {}

    endRotate(): void {}

    render(graphics: PIXI.Graphics, _camera: Camera): void {
        graphics.circle(this.x, this.y, 10);
        graphics.fill({ color: 0x00ff00 });

        graphics.circle(this.x, this.y, 10);
        graphics.stroke({ color: 0xffffff, width: 0 });
    }

    renderSelectionHighlight(graphics: PIXI.Graphics, camera: Camera): void {
        const radius = 10;

        graphics.circle(this.x, this.y, radius + 4 / camera.zoom);
        graphics.fill({ color: 0xffff00, alpha: 0.3 });

        graphics.circle(this.x, this.y, radius);
        graphics.stroke({
            color: 0xffff00,
            width: 3 / camera.zoom,
            alignment: 0.5
        });
    }
}
