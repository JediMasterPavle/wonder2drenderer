import { Container } from 'pixi.js';
import { Point } from './Point';
import type { IEntity } from '../interfaces/IEntity';
import type * as PIXI from 'pixi.js';
import type { Camera } from '../../camera/Camera';
import type { Handle, HandleType } from '../interfaces/ITransformable';
import { Bounds } from '../../math/geometry/Bounds';
import { Rotation } from '../../math/transform/Rotation';
import { Scale } from '../../math/transform/Scale';
import { Clamp } from '../../math/constraints/Clamp';
import { Distance } from '../../math/geometry/Distance';
import { PointMath } from '../../math/geometry/PointMath';
import { Polygon as PolygonMath } from '../../math/geometry/Polygon';

let polygonIdCounter = 0;

export class Polygon implements IEntity {
    public readonly id: string = `polygon-${polygonIdCounter++}`;
    public readonly type = 'polygon' as const;
    public x = 0;
    public y = 0;
    public rotation = 0;
    public scaleX = 1;
    public scaleY = 1;

    public container: Container;
    public parent: Polygon | null = null;
    public children: Polygon[] = [];
    public vertices: Point[] = [];

    constructor() {
      this.container = new Container();
    }

    addChild(child: Polygon) {
        child.parent = this;
        this.children.push(child);
    }

    removeChild(child: Polygon) {
        this.children = this.children.filter(c => c !== child);
        child.parent = null;
    }

    addVertex(point: Point) {
        this.vertices.push(point);
    }

    update(delta: number) {
        for (const node of this.vertices) {
            node.update(delta);
        }

        for (const child of this.children) {
            child.update(delta);
        }
    }

    getLocalBounds(): { minX: number; minY: number; maxX: number; maxY: number; width: number; height: number } {
        if (this.vertices.length === 0) {
            return { minX: 0, minY: 0, maxX: 0, maxY: 0, width: 0, height: 0 };
        }

        const bounds = Bounds.calculate(this.vertices);

        return {
            ...bounds,
            width: Bounds.getWidth(bounds),
            height: Bounds.getHeight(bounds)
        };
    }

    getBounds(): { minX: number; minY: number; maxX: number; maxY: number; width: number; height: number } {
        if (this.vertices.length === 0) {
            return { minX: 0, minY: 0, maxX: 0, maxY: 0, width: 0, height: 0 };
        }

        const transform = this.getWorldTransform();

        const worldPoints = this.vertices.map(vertex =>
            PointMath.translateByComponents(vertex, transform.tx, transform.ty)
        );

        const bounds = Bounds.calculate(worldPoints);

        return {
            ...bounds,
            width: Bounds.getWidth(bounds),
            height: Bounds.getHeight(bounds)
        };
    }

    get width(): number {
        return this.getBounds().width;
    }

    get height(): number {
        return this.getBounds().height;
    }

    getWorldTransform() {
        let tx = this.x;
        let ty = this.y;
        let rot = this.rotation;
        let sx = this.scaleX;
        let sy = this.scaleY;

        if (this.parent) {
            const parentTransform = this.parent.getWorldTransform();
            tx = parentTransform.tx + tx * parentTransform.sx;
            ty = parentTransform.ty + ty * parentTransform.sy;
            rot += parentTransform.rot;
            sx *= parentTransform.sx;
            sy *= parentTransform.sy;
        }

        return { tx, ty, rot, sx, sy };
    }

    containsPoint(worldX: number, worldY: number): boolean {
        if (this.vertices.length === 0) {
            return false;
        }

        const transform = this.getWorldTransform();
        const worldPoints = this.vertices.map(vertex =>
            PointMath.translateByComponents(vertex, transform.tx, transform.ty)
        );

        return PolygonMath.containsPoint(worldPoints, { x: worldX, y: worldY });
    }

    translate(dx: number, dy: number): void {
        this.x += dx;
        this.y += dy;
    }

    rotate(angle: number, pivotX: number, pivotY: number): void {
        this.rotation += angle;

        const pivot = { x: pivotX, y: pivotY };
        for (const vertex of this.vertices) {
            const rotated = Rotation.rotatePoint(vertex, pivot, angle);
            vertex.x = rotated.x;
            vertex.y = rotated.y;
        }
    }

    scale(scaleX: number, scaleY: number, pivotX: number, pivotY: number): void {
        this.scaleX *= scaleX;
        this.scaleY *= scaleY;

        const pivot = { x: pivotX, y: pivotY };
        for (const vertex of this.vertices) {
            const scaled = Scale.scalePoint(vertex, pivot, scaleX, scaleY);
            vertex.x = scaled.x;
            vertex.y = scaled.y;
        }
    }

    getTransformHandles(zoom: number): Handle[] {
        if (this.vertices.length === 0) {
            return [];
        }

        const rotateHandleDistance = 40;

        const bounds = this.getLocalBounds();
        const localCenter = Bounds.getCenter(bounds);

        const unrotatedVertices = this.vertices.map(vertex =>
            Rotation.inverseRotatePoint(vertex, localCenter, this.rotation)
        );

        const unrotatedBounds = Bounds.calculate(unrotatedVertices);
        const origMinX = unrotatedBounds.minX;
        const origMinY = unrotatedBounds.minY;
        const origMaxX = unrotatedBounds.maxX;
        const origMaxY = unrotatedBounds.maxY;

        const rotatePoint = (relX: number, relY: number): { x: number; y: number } => {
            const center = { x: 0, y: 0 };
            const point = { x: relX, y: relY };
            const rotated = Rotation.rotatePoint(point, center, this.rotation);
            const worldOffset = PointMath.add({ x: this.x, y: this.y }, localCenter);
            return PointMath.translate(rotated, worldOffset);
        };

        const nw = rotatePoint(origMinX, origMinY);
        const ne = rotatePoint(origMaxX, origMinY);
        const sw = rotatePoint(origMinX, origMaxY);
        const se = rotatePoint(origMaxX, origMaxY);
        const n = rotatePoint((origMinX + origMaxX) / 2, origMinY);
        const s = rotatePoint((origMinX + origMaxX) / 2, origMaxY);
        const e = rotatePoint(origMaxX, (origMinY + origMaxY) / 2);
        const w = rotatePoint(origMinX, (origMinY + origMaxY) / 2);

        const rotate = rotatePoint(
            (origMinX + origMaxX) / 2,
            origMinY - rotateHandleDistance / zoom
        );

        return [
            { type: 'nw', x: nw.x, y: nw.y },
            { type: 'ne', x: ne.x, y: ne.y },
            { type: 'sw', x: sw.x, y: sw.y },
            { type: 'se', x: se.x, y: se.y },
            { type: 'n', x: n.x, y: n.y },
            { type: 's', x: s.x, y: s.y },
            { type: 'e', x: e.x, y: e.y },
            { type: 'w', x: w.x, y: w.y },
            { type: 'rotate', x: rotate.x, y: rotate.y }
        ];
    }

    render(graphics: PIXI.Graphics, _camera: Camera): void {
        if (this.vertices.length > 0) {
            const transform = this.getWorldTransform();

            const worldVertices: number[] = [];
            for (const vertex of this.vertices) {
                const worldPoint = PointMath.translateByComponents(vertex, transform.tx, transform.ty);
                worldVertices.push(worldPoint.x, worldPoint.y);
            }

            graphics.poly(worldVertices);
            graphics.fill({ color: 0xff0000 });

            graphics.poly(worldVertices);
            graphics.stroke({ color: 0xffffff, width: 0 });
        }

        for (const child of this.children) {
            child.render(graphics, _camera);
        }
    }

    renderSelectionHighlight(graphics: PIXI.Graphics, camera: Camera): void {
        if (this.vertices.length === 0) return;

        const transform = this.getWorldTransform();

        const worldVertices: number[] = [];
        for (const vertex of this.vertices) {
            const worldPoint = PointMath.translateByComponents(vertex, transform.tx, transform.ty);
            worldVertices.push(worldPoint.x, worldPoint.y);
        }

        graphics.poly(worldVertices);
        graphics.stroke({
            color: 0xffff00,
            width: 3 / camera.zoom,
            alignment: 0.5
        });
    }

    private resizeState = {
        active: false,
        handleType: null as HandleType | null,
        startVertices: [] as Array<{ x: number; y: number }>,
        dragStartWorld: null as { x: number; y: number } | null,
        startBounds: null as { minX: number; minY: number; maxX: number; maxY: number; width: number; height: number } | null
    };

    private rotateState = {
        active: false,
        startRotation: 0,
        startAngle: 0,
        centerX: 0,
        centerY: 0,
        startVertices: [] as Array<{ x: number; y: number }>
    };

    startResize(handleType: HandleType, worldX: number, worldY: number): void {
        this.resizeState.active = true;
        this.resizeState.handleType = handleType;
        this.resizeState.dragStartWorld = { x: worldX, y: worldY };

        const bounds = this.getLocalBounds();
        const localCenter = Bounds.getCenter(bounds);

        const unrotatedVertices = this.vertices.map(vertex =>
            Rotation.inverseRotatePoint(vertex, localCenter, this.rotation)
        );

        this.resizeState.startVertices = unrotatedVertices;

        const unrotatedBounds = Bounds.calculate(unrotatedVertices);

        this.resizeState.startBounds = {
            minX: unrotatedBounds.minX,
            minY: unrotatedBounds.minY,
            maxX: unrotatedBounds.maxX,
            maxY: unrotatedBounds.maxY,
            width: Bounds.getWidth(unrotatedBounds),
            height: Bounds.getHeight(unrotatedBounds)
        };
    }

    updateResize(worldX: number, worldY: number): void {
        if (!this.resizeState.active || !this.resizeState.dragStartWorld || !this.resizeState.startBounds) return;

        const worldDelta = PointMath.subtract(
            { x: worldX, y: worldY },
            this.resizeState.dragStartWorld
        );

        const localDelta = Rotation.worldDeltaToLocal(worldDelta, this.rotation);
        const dx = localDelta.x;
        const dy = localDelta.y;

        const bounds = this.resizeState.startBounds;
        const center = Bounds.getCenter(bounds);

        let scaleX = 1;
        let scaleY = 1;

        switch (this.resizeState.handleType) {
            case 'se':
            case 'sw':
            case 'ne':
            case 'nw':
                const startHalfWidth = bounds.width / 2;
                const startHalfHeight = bounds.height / 2;
                const startDiagonal = Distance.diagonal(startHalfWidth, startHalfHeight);

                const xDir = (this.resizeState.handleType === 'se' || this.resizeState.handleType === 'ne') ? 1 : -1;
                const yDir = (this.resizeState.handleType === 'se' || this.resizeState.handleType === 'sw') ? 1 : -1;

                const newHalfWidth = startHalfWidth + dx * xDir;
                const newHalfHeight = startHalfHeight + dy * yDir;
                const newDiagonal = Distance.diagonal(newHalfWidth, newHalfHeight);

                scaleX = scaleY = newDiagonal / startDiagonal;
                break;
            case 'e':
                scaleX = (bounds.width + dx) / bounds.width;
                scaleY = 1;
                break;
            case 'w':
                scaleX = (bounds.width - dx) / bounds.width;
                scaleY = 1;
                break;
            case 's':
                scaleX = 1;
                scaleY = (bounds.height + dy) / bounds.height;
                break;
            case 'n':
                scaleX = 1;
                scaleY = (bounds.height - dy) / bounds.height;
                break;
        }

        scaleX = Clamp.number(scaleX, 0.1, Infinity);
        scaleY = Clamp.number(scaleY, 0.1, Infinity);

        const rotationMatrix = Rotation.getRotationMatrix(this.rotation);

        const currentBounds = this.getLocalBounds();
        const currentCenter = Bounds.getCenter(currentBounds);

        for (let i = 0; i < this.vertices.length; i++) {
            const originalVertex = this.resizeState.startVertices[i];

            const scaledVertex = Scale.scalePoint(originalVertex, center, scaleX, scaleY);

            const rotatedVertex = Rotation.applyRotationMatrix(scaledVertex, center, rotationMatrix);

            const offset = PointMath.offset(center, currentCenter);
            const finalVertex = PointMath.translate(rotatedVertex, offset);
            this.vertices[i].x = finalVertex.x;
            this.vertices[i].y = finalVertex.y;
        }
    }

    endResize(): void {
        this.resizeState.active = false;
        this.resizeState.handleType = null;
        this.resizeState.startVertices = [];
        this.resizeState.dragStartWorld = null;
        this.resizeState.startBounds = null;
    }

    startRotate(worldX: number, worldY: number): void {
        this.rotateState.active = true;
        this.rotateState.startRotation = this.rotation;
        this.rotateState.startVertices = this.vertices.map(v => ({ x: v.x, y: v.y }));

        const bounds = this.getLocalBounds();
        const localCenter = Bounds.getCenter(bounds);
        this.rotateState.centerX = localCenter.x;
        this.rotateState.centerY = localCenter.y;

        const worldCenter = PointMath.translateByComponents(
            { x: this.rotateState.centerX, y: this.rotateState.centerY },
            this.x,
            this.y
        );
        this.rotateState.startAngle = Rotation.getAngle({ x: worldX, y: worldY }, worldCenter);
    }

    updateRotate(worldX: number, worldY: number): void {
        if (!this.rotateState.active) return;

        const worldCenter = PointMath.translateByComponents(
            { x: this.rotateState.centerX, y: this.rotateState.centerY },
            this.x,
            this.y
        );
        const currentAngle = Rotation.getAngle({ x: worldX, y: worldY }, worldCenter);

        const deltaAngle = currentAngle - this.rotateState.startAngle;

        this.rotation = this.rotateState.startRotation + deltaAngle;

        const center = { x: this.rotateState.centerX, y: this.rotateState.centerY };

        for (let i = 0; i < this.vertices.length; i++) {
            const originalVertex = this.rotateState.startVertices[i];
            const rotated = Rotation.rotatePoint(originalVertex, center, deltaAngle);
            this.vertices[i].x = rotated.x;
            this.vertices[i].y = rotated.y;
        }
    }

    endRotate(): void {
        this.rotateState.active = false;
        this.rotateState.startRotation = 0;
        this.rotateState.startAngle = 0;
        this.rotateState.centerX = 0;
        this.rotateState.centerY = 0;
        this.rotateState.startVertices = [];
    }
}
