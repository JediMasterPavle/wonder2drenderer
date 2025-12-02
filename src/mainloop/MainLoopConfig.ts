import * as PIXI from 'pixi.js';
import { Scene } from '../core/Scene';
import { Camera } from '../camera/Camera';
import { RenderPipeline } from '../rendering/RenderPipeline/RenderPipeline';
import { SelectionManager } from '../features/selection/SelectionManager';
import { TransformController } from '../features/transform/TransformController';
import { InteractionSystem } from '../features/interaction/InteractionSystem';
import { DebugPanel } from '../features/diagnostics/DebugPanel';
import { EventBus } from '../events/EventBus';

export class MainLoopConfig {
    static readonly MAX_FPS = 144;
    static readonly MIN_FPS = 60;
    static readonly BASELINE_FRAME_TIME = 16.67;
    static readonly BACKGROUND_COLOR = 0x1099bb;
    static readonly DEBUG_TOGGLE_KEY = 'd';

    static async initializePixiApp(width: number, height: number): Promise<PIXI.Application> {
        const app = new PIXI.Application();
        await app.init({
            width,
            height,
            backgroundColor: this.BACKGROUND_COLOR,
            resizeTo: window,
        });
        document.body.appendChild(app.canvas);
        return app;
    }

    static createCoreSystem(width: number, height: number, eventBus: EventBus) {
        const scene = new Scene();
        const camera = new Camera(width, height);
        camera.setEventBus(eventBus);
        return { scene, camera };
    }

    static createFeatureSystems(eventBus: EventBus) {
        const selectionManager = new SelectionManager();
        selectionManager.setEventBus(eventBus);
        const transformController = new TransformController();
        return { selectionManager, transformController };
    }

    static wireUpSystems(
        app: PIXI.Application,
        scene: Scene,
        camera: Camera,
        selectionManager: SelectionManager,
        transformController: TransformController
    ) {
        const renderPipeline = new RenderPipeline(app, scene, camera);

        const interactionSystem = new InteractionSystem(
            app,
            camera,
            scene,
            selectionManager,
            transformController
        );

        renderPipeline.setSelectionManager(selectionManager);
        renderPipeline.setInteractionSystem(interactionSystem);
        renderPipeline.setTransformController(transformController);

        const debugPanel = new DebugPanel(
            renderPipeline.getDiagnosticsLayer().container,
            camera,
            selectionManager,
            interactionSystem,
            app
        );
        renderPipeline.setDebugPanel(debugPanel);

        return { renderPipeline, interactionSystem, debugPanel };
    }

    static setupResizeHandler(app: PIXI.Application, camera: Camera) {
        window.addEventListener('resize', () => {
            app.renderer.resize(window.innerWidth, window.innerHeight);
            camera.setViewportSize(window.innerWidth, window.innerHeight);
        });
    }

    static setupKeyboardHandler(debugPanel: DebugPanel) {
        window.addEventListener('keydown', (e) => {
            if (e.key.toLowerCase() === this.DEBUG_TOGGLE_KEY.toLowerCase()) {
                debugPanel.toggleVisibility();
            }
        });
    }

    static setupRenderLoop(app: PIXI.Application, interactionSystem: InteractionSystem, renderPipeline: RenderPipeline) {
        let lastFrameTime = performance.now();

        app.ticker.maxFPS = this.MAX_FPS;
        app.ticker.minFPS = this.MIN_FPS;

        app.ticker.add(() => {
            const currentTime = performance.now();
            const deltaTime = currentTime - lastFrameTime;
            lastFrameTime = currentTime;

            const delta = deltaTime / this.BASELINE_FRAME_TIME;

            interactionSystem.update();
            renderPipeline.update(delta);
        });
    }
}
