import * as PIXI from 'pixi.js';
import { Scene } from '../../core/Scene';
import { Camera } from '../../camera/Camera';
import { Layer } from '../../core/Layer';
import { SelectionManager } from '../../features/selection/SelectionManager';
import { TransformController } from '../../features/transform/TransformController';
import { InteractionSystem } from '../../features/interaction/InteractionSystem';
import { DebugPanel } from '../../features/diagnostics/DebugPanel';
import { SelectionRenderer } from '../SelectionRenderer/SelectionRenderer';
import { HandleRenderer } from '../HandleRenderer/HandleRenderer';
import type { IRenderLayer } from '../../core/interfaces/IRenderLayer';
import { RenderPipelineConfig, type GraphicsSetup } from './RenderPipelineConfig';

export class RenderPipeline {
    private app: PIXI.Application;
    private scene: Scene;
    private camera: Camera;

    private layers: Layer[] = [];
    private renderers: IRenderLayer[] = [];
    private graphics: GraphicsSetup;

    private selectionManager: SelectionManager | null = null;

    constructor(app: PIXI.Application, scene: Scene, camera: Camera) {
        this.app = app;
        this.scene = scene;
        this.camera = camera;

        this.layers = RenderPipelineConfig.initializeLayers(this.app.stage);

        this.graphics = RenderPipelineConfig.createGraphics(this.layers);

        this.renderers = RenderPipelineConfig.createRenderers(scene, camera, this.graphics, this.layers);
    }

    public setSelectionManager(selectionManager: SelectionManager): void {
        this.selectionManager = selectionManager;

        const newRenderer = new SelectionRenderer(
            this.camera,
            selectionManager,
            this.graphics.selectionGraphics,
            this.graphics.selectionRectGraphics
        );

        this.renderers[RenderPipelineConfig.getSelectionRendererIndex()] = newRenderer;
    }

    public setTransformController(transformController: TransformController): void {
        if (this.selectionManager) {
            const newRenderer = new HandleRenderer(
                this.camera,
                this.selectionManager,
                transformController,
                this.graphics.handlesGraphics
            );

            this.renderers[RenderPipelineConfig.getHandleRendererIndex()] = newRenderer;
        }
    }

    public setInteractionSystem(interactionSystem: InteractionSystem): void {
        const selectionRenderer = RenderPipelineConfig.getSelectionRenderer(this.renderers);
        selectionRenderer.setInteractionSystem(interactionSystem);
    }

    public setDebugPanel(debugPanel: DebugPanel): void {
        const diagnosticsRenderer = RenderPipelineConfig.getDiagnosticsRenderer(this.renderers);
        diagnosticsRenderer.setDebugPanel(debugPanel);
    }

    public getDiagnosticsLayer(): Layer {
        return RenderPipelineConfig.getDiagnosticsLayer(this.layers);
    }

    public update(delta: number): void {
        this.scene.update(delta);

        for (const renderer of this.renderers) {
            renderer.update(delta);
        }

        this.applyCamera();
    }

    private applyCamera(): void {
        const worldLayer = RenderPipelineConfig.getWorldLayer(this.layers);
        worldLayer.container.position.set(-this.camera.x, -this.camera.y);
        worldLayer.container.scale.set(this.camera.zoom);
    }
}
