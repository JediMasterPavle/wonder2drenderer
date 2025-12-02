import * as PIXI from 'pixi.js';
import { Camera } from '../../camera/Camera';
import { Scene } from '../../core/Scene';
import { SelectionManager, type Selectable } from '../selection/SelectionManager';
import { TransformController } from '../transform/TransformController';
import type { IEntity } from '../../core/interfaces/IEntity';
import { Distance } from '../../math/geometry/Distance';
import { Bounds } from '../../math/geometry/Bounds';

export class InteractionSystem {
    private app: PIXI.Application;
    private camera: Camera;
    private scene: Scene;
    private selectionManager: SelectionManager;
    private transformController: TransformController;

    private isDragging: boolean = false;
    private mouseDownPos: { x: number; y: number } | null = null;
    private clickedOnEmpty: boolean = false;

    private zoomState = {
        current: 1,
        target: 1,
        speed: 0.15,
        min: 1,
        max: 5,
        pivotScreen: null as { x: number; y: number } | null,
        pivotWorld: null as { x: number; y: number } | null
    };

    private mouseState = {
        screenX: 0,
        screenY: 0,
        worldX: 0,
        worldY: 0
    };

    private selectionRect = {
        active: false,
        startWorld: null as { x: number; y: number } | null,
        endWorld: null as { x: number; y: number } | null
    };

    constructor(
        app: PIXI.Application,
        camera: Camera,
        scene: Scene,
        selectionManager: SelectionManager,
        transformController: TransformController
    ) {
        this.app = app;
        this.camera = camera;
        this.scene = scene;
        this.selectionManager = selectionManager;
        this.transformController = transformController;
        this.zoomState.current = camera.zoom;
        this.zoomState.target = camera.zoom;

        this.setupEventListeners();
    }

    private setupEventListeners(): void {
        const canvas = this.app.canvas as HTMLCanvasElement;

        canvas.addEventListener('wheel', (e) => this.handleWheel(e), { passive: false });
        canvas.addEventListener('mousedown', (e) => this.handleMouseDown(e));
        canvas.addEventListener('mousemove', (e) => this.handleMouseMove(e));
        canvas.addEventListener('mouseup', () => this.handleMouseUp());
        canvas.addEventListener('contextmenu', (e) => e.preventDefault());
    }

    private handleWheel(e: WheelEvent): void {
        e.preventDefault();

        const zoomDelta = e.deltaY > 0 ? -0.1 : 0.1;
        this.zoomState.target = Math.max(
            this.zoomState.min,
            Math.min(this.zoomState.max, this.zoomState.target + zoomDelta)
        );

        if (this.zoomState.target === 1.0) {
            this.zoomState.pivotScreen = null;
            this.zoomState.pivotWorld = null;
        } else {
            this.zoomState.pivotScreen = { x: e.clientX, y: e.clientY };
            this.zoomState.pivotWorld = {
                x: (e.clientX + this.camera.x) / this.camera.zoom,
                y: (e.clientY + this.camera.y) / this.camera.zoom
            };
        }
    }

    private handleMouseDown(e: MouseEvent): void {
        const worldPos = this.screenToWorld(e.clientX, e.clientY);
        this.mouseDownPos = { x: worldPos.x, y: worldPos.y };

        const selected = this.selectionManager.getSelected();
        if (selected.length === 1) {
            const entity = selected[0];
            const handles = entity.getTransformHandles(this.camera.zoom);

            if (handles.length > 0) {
                const handleType = this.transformController.hitTestHandle(worldPos.x, worldPos.y, entity, this.camera.zoom);

                if (handleType) {
                    if (handleType === 'rotate') {
                        this.transformController.startRotate(entity, worldPos.x, worldPos.y);
                    } else {
                        this.transformController.startResize(entity, handleType, worldPos.x, worldPos.y);
                    }
                    this.isDragging = false;
                    this.clickedOnEmpty = false;
                    return;
                }
            }
        }

        const clickedItem = this.getItemAtPosition(worldPos.x, worldPos.y);

        if (clickedItem) {
            const multiSelect = e.shiftKey;

            if (!this.selectionManager.isSelected(clickedItem)) {
                this.selectionManager.select(clickedItem, multiSelect);
            }

            const selectedItems = this.selectionManager.getSelected();
            this.transformController.startDrag(selectedItems, worldPos.x, worldPos.y);
            this.isDragging = true;
            this.clickedOnEmpty = false;
        } else {
            this.clickedOnEmpty = true;
            this.selectionRect.startWorld = { x: worldPos.x, y: worldPos.y };
            this.selectionRect.endWorld = { x: worldPos.x, y: worldPos.y };
        }
    }

    private handleMouseMove(e: MouseEvent): void {
        this.mouseState.screenX = e.clientX;
        this.mouseState.screenY = e.clientY;

        const worldPos = this.screenToWorld(e.clientX, e.clientY);

        if (this.transformController.isResizing()) {
            this.transformController.updateResize(worldPos.x, worldPos.y);
            return;
        }

        if (this.transformController.isRotating()) {
            this.transformController.updateRotate(worldPos.x, worldPos.y);
            return;
        }

        if (this.clickedOnEmpty && this.mouseDownPos) {
            const dragDistance = Distance.pointToPoint(this.mouseDownPos, worldPos);

            if (dragDistance > 5) {
                this.selectionRect.active = true;
                this.selectionRect.endWorld = { x: worldPos.x, y: worldPos.y };
            }
            return;
        }

        if (!this.isDragging || !this.mouseDownPos) return;

        const selected = this.selectionManager.getSelected();
        const bounds = this.camera.getAbsoluteWorldBounds();

        this.transformController.updateDrag(selected, worldPos.x, worldPos.y, bounds);
    }

    private handleMouseUp(): void {
        if (this.transformController.isResizing()) {
            this.transformController.endResize();
            this.mouseDownPos = null;
            return;
        }

        if (this.transformController.isRotating()) {
            this.transformController.endRotate();
            this.mouseDownPos = null;
            return;
        }

        if (this.selectionRect.active && this.selectionRect.startWorld && this.selectionRect.endWorld) {
            const rectBounds = Bounds.calculate([this.selectionRect.startWorld, this.selectionRect.endWorld]);

            this.selectionManager.clearSelection();

            for (const entity of this.scene.getSelectables()) {
                if (this.isEntityInRectangle(entity, rectBounds)) {
                    this.selectionManager.select(entity, true);
                }
            }

            this.selectionRect.active = false;
            this.selectionRect.startWorld = null;
            this.selectionRect.endWorld = null;
        } else if (this.clickedOnEmpty && !this.selectionRect.active) {
            this.selectionManager.clearSelection();
        }

        if (this.isDragging) {
            this.transformController.endDrag();
            this.isDragging = false;
        }

        this.mouseDownPos = null;
        this.clickedOnEmpty = false;
    }

    private screenToWorld(screenX: number, screenY: number): { x: number; y: number } {
        const worldX = (screenX + this.camera.x) / this.camera.zoom;
        const worldY = (screenY + this.camera.y) / this.camera.zoom;
        return { x: worldX, y: worldY };
    }

    private getItemAtPosition(worldX: number, worldY: number): Selectable | null {
        const selectables = this.scene.getSelectables();

        for (const entity of selectables) {
            if (entity.containsPoint(worldX, worldY)) {
                return entity;
            }
        }
        return null;
    }

    private isEntityInRectangle(entity: IEntity, rectBounds: { minX: number; maxX: number; minY: number; maxY: number }): boolean {
        const entityBounds = entity.getBounds();
        return Bounds.intersect(entityBounds, rectBounds);
    }

    public update(): void {
        this.updateZoom();
        this.updateMouseState();
    }

    private updateZoom(): void {
        if (Math.abs(this.zoomState.current - this.zoomState.target) > 0.001) {
            if (this.zoomState.pivotScreen && this.zoomState.pivotWorld) {
                this.zoomState.current += (this.zoomState.target - this.zoomState.current) * this.zoomState.speed;
                this.camera.setZoom(this.zoomState.current);

                this.camera.x = this.zoomState.pivotWorld.x * this.zoomState.current - this.zoomState.pivotScreen.x;
                this.camera.y = this.zoomState.pivotWorld.y * this.zoomState.current - this.zoomState.pivotScreen.y;
            } else {
                this.zoomState.current += (this.zoomState.target - this.zoomState.current) * this.zoomState.speed;
                this.camera.setZoom(this.zoomState.current);

                this.camera.x += (0 - this.camera.x) * this.zoomState.speed;
                this.camera.y += (0 - this.camera.y) * this.zoomState.speed;
            }
        } else {
            this.zoomState.pivotScreen = null;
            this.zoomState.pivotWorld = null;

            if (this.zoomState.target === 1.0) {
                this.camera.x = 0;
                this.camera.y = 0;
            }
        }
    }

    private updateMouseState(): void {
        const world = this.screenToWorld(this.mouseState.screenX, this.mouseState.screenY);
        this.mouseState.worldX = world.x;
        this.mouseState.worldY = world.y;
    }

    public getMouseState(): { screenX: number; screenY: number; worldX: number; worldY: number } {
        return { ...this.mouseState };
    }

    public getSelectionRectangle(): { active: boolean; startWorld: { x: number; y: number } | null; endWorld: { x: number; y: number } | null } {
        return {
            active: this.selectionRect.active,
            startWorld: this.selectionRect.startWorld,
            endWorld: this.selectionRect.endWorld
        };
    }

    public setZoomLimits(min: number, max: number): void {
        this.zoomState.min = min;
        this.zoomState.max = max;
    }

    public setZoomSpeed(speed: number): void {
        this.zoomState.speed = Math.max(0.01, Math.min(1, speed));
    }
}
