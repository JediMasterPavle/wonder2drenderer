import * as PIXI from 'pixi.js';
import type { DebugPanel } from '../../features/diagnostics/DebugPanel';
import type { IRenderLayer } from '../../core/interfaces/IRenderLayer';

export class DiagnosticsRenderer implements IRenderLayer {
    public readonly name = 'DiagnosticsRenderer';
    public readonly zIndex = 3;

    private debugPanel: DebugPanel | null = null;
    public readonly container: PIXI.Container;

    constructor(container: PIXI.Container) {
        this.container = container;
    }

    setDebugPanel(debugPanel: DebugPanel): void {
        this.debugPanel = debugPanel;
    }

    update(_delta: number): void {
        if (this.debugPanel) {
            this.debugPanel.update();
        }
    }

    clear(): void {
        // Debug panel manages its own clearing
    }
}
