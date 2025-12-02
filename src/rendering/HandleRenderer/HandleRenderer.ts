import * as PIXI from 'pixi.js';
import type { Camera } from '../../camera/Camera';
import type { SelectionManager } from '../../features/selection/SelectionManager';
import type { TransformController } from '../../features/transform/TransformController';
import type { IRenderLayer } from '../../core/interfaces/IRenderLayer';
import type { Handle } from '../../core/interfaces/ITransformable';
import { HandleRendererConfig } from './HandleRendererConfig';

export class HandleRenderer implements IRenderLayer {
    public readonly name = 'HandleRenderer';
    public readonly zIndex = 2;

    private camera: Camera;
    private selectionManager: SelectionManager;
    private graphics: PIXI.Graphics;

    constructor(
        camera: Camera,
        selectionManager: SelectionManager,
        _transformController: TransformController,
        graphics: PIXI.Graphics
    ) {
        this.camera = camera;
        this.selectionManager = selectionManager;
        this.graphics = graphics;
    }

    update(_delta: number): void {
        this.render();
    }

    clear(): void {
        this.graphics.clear();
    }

    private render(): void {
        this.graphics.clear();

        const selected = this.selectionManager.getSelected();

        if (selected.length === 1) {
            const entity = selected[0];
            const handles = entity.getTransformHandles(this.camera.zoom);

            if (handles.length > 0) {
                const nw = handles.find(h => h.type === 'nw')!;
                const ne = handles.find(h => h.type === 'ne')!;
                const se = handles.find(h => h.type === 'se')!;
                const sw = handles.find(h => h.type === 'sw')!;

                this.graphics.moveTo(nw.x, nw.y);
                this.graphics.lineTo(ne.x, ne.y);
                this.graphics.lineTo(se.x, se.y);
                this.graphics.lineTo(sw.x, sw.y);
                this.graphics.lineTo(nw.x, nw.y);
                this.graphics.stroke(HandleRendererConfig.createBBoxStroke(this.camera.zoom));

                for (const handle of handles) {
                    if (handle.type === 'rotate') {
                        this.renderRotateHandle(handle.x, handle.y, handles);
                    } else {
                        this.renderResizeHandle(handle.x, handle.y);
                    }
                }
            }
        }
    }

    private renderResizeHandle(x: number, y: number): void {
        const size = HandleRendererConfig.getHandleSize(this.camera.zoom);

        this.graphics.rect(x - size / 2, y - size / 2, size, size);
        this.graphics.fill({ color: HandleRendererConfig.BORDER_COLOR });

        const innerSize = size * HandleRendererConfig.HANDLE_CENTER_SCALE;
        this.graphics.rect(x - innerSize / 2, y - innerSize / 2, innerSize, innerSize);
        this.graphics.fill({ color: HandleRendererConfig.CENTER_COLOR });
    }

    private renderRotateHandle(x: number, y: number, handles: Handle[]): void {
        const radius = HandleRendererConfig.getRotateRadius(this.camera.zoom);

        const topHandle = handles.find(h => h.type === 'n')!;

        this.graphics.moveTo(topHandle.x, topHandle.y);
        this.graphics.lineTo(x, y);
        this.graphics.stroke(HandleRendererConfig.createConnectorStroke(this.camera.zoom));

        this.graphics.circle(x, y, radius);
        this.graphics.fill({ color: HandleRendererConfig.BORDER_COLOR });

        // Inner circle (white center)
        this.graphics.circle(x, y, radius * HandleRendererConfig.HANDLE_CENTER_SCALE);
        this.graphics.fill({ color: HandleRendererConfig.CENTER_COLOR });
    }
}
