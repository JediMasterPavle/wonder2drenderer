import * as PIXI from 'pixi.js';

/**
 * Configuration for transform handle rendering
 * All properties and methods are static for easy access
 */
export class HandleRendererConfig {
    // Colors
    static readonly BORDER_COLOR = 0x00aaff;
    static readonly CENTER_COLOR = 0xffffff;

    // Sizes (in pixels before zoom scaling)
    static readonly RESIZE_HANDLE_SIZE = 8;
    static readonly ROTATE_HANDLE_RADIUS = 8;
    static readonly HANDLE_CENTER_SCALE = 0.5; // Inner size = outer size * 0.5

    // Bounding box
    static readonly BBOX_STROKE_WIDTH = 1.5;
    static readonly BBOX_STROKE_ALIGNMENT = 0.5;

    // Rotate handle connector line
    static readonly CONNECTOR_STROKE_WIDTH = 1;

    /**
     * Create bounding box stroke style
     */
    static createBBoxStroke(zoom: number): PIXI.StrokeInput {
        return {
            color: this.BORDER_COLOR,
            width: this.BBOX_STROKE_WIDTH / zoom,
            alignment: this.BBOX_STROKE_ALIGNMENT
        };
    }

    /**
     * Create rotate handle connector stroke style
     */
    static createConnectorStroke(zoom: number): PIXI.StrokeInput {
        return {
            color: this.BORDER_COLOR,
            width: this.CONNECTOR_STROKE_WIDTH / zoom
        };
    }

    /**
     * Get scaled handle size
     */
    static getHandleSize(zoom: number): number {
        return this.RESIZE_HANDLE_SIZE / zoom;
    }

    /**
     * Get scaled rotate handle radius
     */
    static getRotateRadius(zoom: number): number {
        return this.ROTATE_HANDLE_RADIUS / zoom;
    }
}
