import type { EventBus } from '../events/EventBus';

export class Camera {
    public x: number;
    public y: number;
    public zoom: number;
    private viewportWidth: number;
    private viewportHeight: number;
    private eventBus: EventBus | null = null;

    constructor(viewportWidth: number = 800, viewportHeight: number = 600) {
        this.x = 0;
        this.y = 0;
        this.zoom = 1;
        this.viewportWidth = viewportWidth;
        this.viewportHeight = viewportHeight;
    }

    pan(dx: number, dy: number): void {
        this.x += dx;
        this.y += dy;

        // Emit camera:moved event
        if (this.eventBus) {
            this.eventBus.emit('camera:moved', { x: this.x, y: this.y });
        }
    }

    setZoom(z: number): void {
        const oldZoom = this.zoom;
        this.zoom = Math.max(1, Math.min(5, z)); // Min=1, Max=5

        // Emit camera:zoomed event only if zoom actually changed
        if (this.eventBus && oldZoom !== this.zoom) {
            this.eventBus.emit('camera:zoomed', {
                zoom: this.zoom,
                focusX: this.viewportWidth / 2,
                focusY: this.viewportHeight / 2
            });
        }
    }

    setEventBus(eventBus: EventBus): void {
        this.eventBus = eventBus;
    }

    setViewportSize(width: number, height: number): void {
        this.viewportWidth = width;
        this.viewportHeight = height;
    }

    getWorldBounds(): { minX: number; minY: number; maxX: number; maxY: number } {
        return {
            minX: this.x / this.zoom,
            minY: this.y / this.zoom,
            maxX: (this.x + this.viewportWidth) / this.zoom,
            maxY: (this.y + this.viewportHeight) / this.zoom
        };
    }

    getAbsoluteWorldBounds(): { minX: number; minY: number; maxX: number; maxY: number } {
        // Returns the fixed world bounds at zoom=1 (the entire world area)
        return {
            minX: 0,
            minY: 0,
            maxX: this.viewportWidth,
            maxY: this.viewportHeight
        };
    }
}
