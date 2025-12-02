import * as PIXI from 'pixi.js';

/**
 * Configuration for selection rendering
 * All properties and methods are static for easy access
 */
export class SelectionRendererConfig {
    // Selection rectangle
    static readonly RECT_STROKE_COLOR = 0xffffff;
    static readonly RECT_STROKE_WIDTH = 2;
    static readonly RECT_STROKE_ALIGNMENT = 0.5;
    static readonly RECT_STROKE_CAP = 'round';

    /**
     * Create selection rectangle stroke style
     */
    static createSelectionRectStroke(zoom: number): PIXI.StrokeInput {
        return {
            color: this.RECT_STROKE_COLOR,
            width: this.RECT_STROKE_WIDTH / zoom,
            alignment: this.RECT_STROKE_ALIGNMENT,
            cap: this.RECT_STROKE_CAP
        };
    }
}
