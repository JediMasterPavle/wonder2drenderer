import * as PIXI from 'pixi.js';
import { Layer } from '../../core/Layer';
import { SelectionManager } from '../../features/selection/SelectionManager';
import { TransformController } from '../../features/transform/TransformController';
import { WorldRenderer } from '../WorldRenderer/WorldRenderer';
import { SelectionRenderer } from '../SelectionRenderer/SelectionRenderer';
import { HandleRenderer } from '../HandleRenderer/HandleRenderer';
import { DiagnosticsRenderer } from '../DiagnosticsRenderer/DiagnosticsRenderer';
import type { IRenderLayer } from '../../core/interfaces/IRenderLayer';
import type { Scene } from '../../core/Scene';
import type { Camera } from '../../camera/Camera';

/**
 * Graphics setup configuration
 * Defines which graphics objects belong to which layer
 */
export interface GraphicsSetup {
    worldGraphics: PIXI.Graphics;
    selectionGraphics: PIXI.Graphics;
    selectionRectGraphics: PIXI.Graphics;
    handlesGraphics: PIXI.Graphics;
}

/**
 * Configuration for render pipeline initialization
 * All properties and methods are static for easy access
 */
export class RenderPipelineConfig {
    /**
     * Layer indices for internal use only
     * External access should use getter methods like getWorldLayer()
     */
    private static readonly LayerIndex = {
        WORLD: 0,
        UI: 1,
        DIAGNOSTICS: 2
    } as const;

    /**
     * Renderer indices for internal use only
     * External access should use getter methods like getSelectionRenderer()
     */
    private static readonly RendererIndex = {
        WORLD: 0,
        SELECTION: 1,
        HANDLE: 2,
        DIAGNOSTICS: 3
    } as const;

    /**
     * Layer configuration
     * Add new layers here - the rest of the code adapts automatically
     */
    private static readonly LAYER_CONFIGS = [
        { order: 0, worldSpace: true },   // World layer
        { order: 1, worldSpace: false },  // UI layer
        { order: 2, worldSpace: false }   // Diagnostics layer
    ] as const;

    // ============================================================================
    // Layer Getter Methods (READ operations)
    // ============================================================================

    /**
     * Get the world layer
     */
    static getWorldLayer(layers: Layer[]): Layer {
        return layers[this.LayerIndex.WORLD];
    }

    /**
     * Get the UI layer
     */
    static getUILayer(layers: Layer[]): Layer {
        return layers[this.LayerIndex.UI];
    }

    /**
     * Get the diagnostics layer
     */
    static getDiagnosticsLayer(layers: Layer[]): Layer {
        return layers[this.LayerIndex.DIAGNOSTICS];
    }

    // ============================================================================
    // Renderer Getter Methods (READ operations)
    // ============================================================================

    /**
     * Get the world renderer
     */
    static getWorldRenderer(renderers: IRenderLayer[]): IRenderLayer {
        return renderers[this.RendererIndex.WORLD];
    }

    /**
     * Get the selection renderer
     */
    static getSelectionRenderer(renderers: IRenderLayer[]): SelectionRenderer {
        return renderers[this.RendererIndex.SELECTION] as SelectionRenderer;
    }

    /**
     * Get the handle renderer
     */
    static getHandleRenderer(renderers: IRenderLayer[]): HandleRenderer {
        return renderers[this.RendererIndex.HANDLE] as HandleRenderer;
    }

    /**
     * Get the diagnostics renderer
     */
    static getDiagnosticsRenderer(renderers: IRenderLayer[]): DiagnosticsRenderer {
        return renderers[this.RendererIndex.DIAGNOSTICS] as DiagnosticsRenderer;
    }

    // ============================================================================
    // Index Getter Methods (for WRITE operations)
    // ============================================================================

    /**
     * Get the index for the selection renderer (for array assignment)
     */
    static getSelectionRendererIndex(): number {
        return this.RendererIndex.SELECTION;
    }

    /**
     * Get the index for the handle renderer (for array assignment)
     */
    static getHandleRendererIndex(): number {
        return this.RendererIndex.HANDLE;
    }

    // ============================================================================
    // Initialization Methods
    // ============================================================================

    /**
     * Initialize layers from configuration
     */
    static initializeLayers(stage: PIXI.Container): Layer[] {
        const layers: Layer[] = [];

        stage.sortableChildren = true;

        for (const config of this.LAYER_CONFIGS) {
            const layer = new Layer(config.order, config.worldSpace);
            layers.push(layer);
            stage.addChild(layer.container);
        }

        return layers;
    }

    /**
     * Create and setup all graphics objects
     */
    static createGraphics(layers: Layer[]): GraphicsSetup {
        const worldLayer = layers[this.LayerIndex.WORLD];

        // Create graphics objects
        const worldGraphics = new PIXI.Graphics();
        const selectionGraphics = new PIXI.Graphics();
        const selectionRectGraphics = new PIXI.Graphics();
        const handlesGraphics = new PIXI.Graphics();

        // Add graphics to world layer
        worldLayer.addGraphics(worldGraphics);
        worldLayer.addGraphics(selectionGraphics);
        worldLayer.addGraphics(selectionRectGraphics);
        worldLayer.addGraphics(handlesGraphics);

        return {
            worldGraphics,
            selectionGraphics,
            selectionRectGraphics,
            handlesGraphics
        };
    }

    /**
     * Initialize renderers array
     */
    static createRenderers(
        scene: Scene,
        camera: Camera,
        graphics: GraphicsSetup,
        layers: Layer[]
    ): IRenderLayer[] {
        // Create temporary placeholder managers for initialization
        const tempSelectionManager = new SelectionManager();
        const tempTransformController = new TransformController();

        const diagnosticsLayer = layers[this.LayerIndex.DIAGNOSTICS];

        return [
            new WorldRenderer(scene, camera, graphics.worldGraphics),
            new SelectionRenderer(camera, tempSelectionManager, graphics.selectionGraphics, graphics.selectionRectGraphics),
            new HandleRenderer(camera, tempSelectionManager, tempTransformController, graphics.handlesGraphics),
            new DiagnosticsRenderer(diagnosticsLayer.container)
        ];
    }
}
