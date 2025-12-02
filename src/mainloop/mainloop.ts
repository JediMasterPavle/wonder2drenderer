import { EventBus } from '../events/EventBus';
import { setupScene } from '../testing/SetupScene';
import { MainLoopConfig } from './MainLoopConfig';

async function init() {
    const width = window.innerWidth;
    const height = window.innerHeight;

    const app = await MainLoopConfig.initializePixiApp(width, height);

    const eventBus = new EventBus();

    const { scene, camera } = MainLoopConfig.createCoreSystem(width, height, eventBus);
    const { selectionManager, transformController } = MainLoopConfig.createFeatureSystems(eventBus);

    const { renderPipeline, interactionSystem, debugPanel } = MainLoopConfig.wireUpSystems(
        app,
        scene,
        camera,
        selectionManager,
        transformController
    );

    setupScene(scene);

    MainLoopConfig.setupResizeHandler(app, camera);
    MainLoopConfig.setupKeyboardHandler(debugPanel);
    MainLoopConfig.setupRenderLoop(app, interactionSystem, renderPipeline);
}

init();
