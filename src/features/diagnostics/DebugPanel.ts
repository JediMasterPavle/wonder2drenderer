import * as PIXI from 'pixi.js';
import { Camera } from '../../camera/Camera';
import { SelectionManager } from '../selection/SelectionManager';
import { InteractionSystem } from '../interaction/InteractionSystem';

export class DebugPanel {
    private text: PIXI.Text;
    private camera: Camera;
    private selectionManager: SelectionManager;
    private interactionSystem: InteractionSystem;
    private app: PIXI.Application;
    private visible: boolean = true;

    constructor(
        container: PIXI.Container,
        camera: Camera,
        selectionManager: SelectionManager,
        interactionSystem: InteractionSystem,
        app: PIXI.Application
    ) {
        this.camera = camera;
        this.selectionManager = selectionManager;
        this.interactionSystem = interactionSystem;
        this.app = app;

        this.text = new PIXI.Text({
            text: '',
            style: {
                fontFamily: 'monospace',
                fontSize: 14,
                fill: 0xffffff,
                align: 'left'
            }
        });

        this.text.x = 10;
        this.text.y = 10;
        container.addChild(this.text);
    }

    public toggleVisibility(): void {
        this.visible = !this.visible;
        this.text.visible = this.visible;
    }

    public setVisibility(visible: boolean): void {
        this.visible = visible;
        this.text.visible = visible;
    }

    public update(): void {
        const mouseState = this.interactionSystem.getMouseState();
        const fps = Math.round(this.app.ticker.FPS);
        const zoom = this.camera.zoom.toFixed(2);
        const selectionCount = this.selectionManager.getSelectionCount();
        const selected = this.selectionManager.getSelected();

        let diagnosticsText = `FPS: ${fps}\n`;
        diagnosticsText += `Zoom: ${zoom}x\n`;
        diagnosticsText += `Selection: ${selectionCount} items\n`;
        diagnosticsText += `Mouse (Screen): (${Math.round(mouseState.screenX)}, ${Math.round(mouseState.screenY)})\n`;
        diagnosticsText += `Mouse (World): (${Math.round(mouseState.worldX)}, ${Math.round(mouseState.worldY)})\n`;

        if (selected.length > 0) {
            diagnosticsText += `\nSelected Items:\n`;
            for (let i = 0; i < Math.min(selected.length, 3); i++) {
                const item = selected[i];
                const bounds = item.getBounds();
                const transform = item.getWorldTransform();

                diagnosticsText += `  ${item.type}: pos=(${Math.round(item.x)}, ${Math.round(item.y)})`;
                diagnosticsText += ` size=(${Math.round(bounds.width)}x${Math.round(bounds.height)})`;

                diagnosticsText += ` rot=${(transform.rot * 180 / Math.PI).toFixed(1)}°`;

                diagnosticsText += '\n';
            }

            if (selected.length > 3) {
                diagnosticsText += `  ... and ${selected.length - 3} more\n`;
            }
        }

        this.text.text = diagnosticsText;
    }
}
