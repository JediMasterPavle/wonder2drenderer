import * as PIXI from 'pixi.js';
import type { Camera } from '../../camera/Camera';
import type { SelectionManager } from '../../features/selection/SelectionManager';
import type { InteractionSystem } from '../../features/interaction/InteractionSystem';
import type { IRenderLayer } from '../../core/interfaces/IRenderLayer';
import { SelectionRendererConfig } from './SelectionRendererConfig';

export class SelectionRenderer implements IRenderLayer {
    public readonly name = 'SelectionRenderer';
    public readonly zIndex = 1;

    private camera: Camera;
    private selectionManager: SelectionManager;
    private interactionSystem: InteractionSystem | null;
    private selectionGraphics: PIXI.Graphics;
    private selectionRectGraphics: PIXI.Graphics;

    constructor(
        camera: Camera,
        selectionManager: SelectionManager,
        selectionGraphics: PIXI.Graphics,
        selectionRectGraphics: PIXI.Graphics
    ) {
        this.camera = camera;
        this.selectionManager = selectionManager;
        this.interactionSystem = null;
        this.selectionGraphics = selectionGraphics;
        this.selectionRectGraphics = selectionRectGraphics;
    }

    setInteractionSystem(interactionSystem: InteractionSystem): void {
        this.interactionSystem = interactionSystem;
    }

    update(_delta: number): void {
        this.renderSelectionHighlights();
        this.renderSelectionRectangle();
    }

    clear(): void {
        this.selectionGraphics.clear();
        this.selectionRectGraphics.clear();
    }

    private renderSelectionHighlights(): void {
        this.selectionGraphics.clear();

        const selected = this.selectionManager.getSelected();
        for (const item of selected) {
            item.renderSelectionHighlight(this.selectionGraphics, this.camera);
        }
    }

    private renderSelectionRectangle(): void {
        this.selectionRectGraphics.clear();
        if (!this.interactionSystem) return;

        const rect = this.interactionSystem.getSelectionRectangle();
        if (!rect.active || !rect.startWorld || !rect.endWorld) return;

        const minX = Math.min(rect.startWorld.x, rect.endWorld.x);
        const maxX = Math.max(rect.startWorld.x, rect.endWorld.x);
        const minY = Math.min(rect.startWorld.y, rect.endWorld.y);
        const maxY = Math.max(rect.startWorld.y, rect.endWorld.y);

        this.selectionRectGraphics.rect(minX, minY, maxX - minX, maxY - minY);
        this.selectionRectGraphics.stroke(SelectionRendererConfig.createSelectionRectStroke(this.camera.zoom));
    }
}
