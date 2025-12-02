import * as PIXI from 'pixi.js';
import type { Scene } from '../../core/Scene';
import type { Camera } from '../../camera/Camera';
import type { IRenderLayer } from '../../core/interfaces/IRenderLayer';

export class WorldRenderer implements IRenderLayer {
    public readonly name = 'WorldRenderer';
    public readonly zIndex = 0;

    private scene: Scene;
    private camera: Camera;
    private graphics: PIXI.Graphics;

    constructor(scene: Scene, camera: Camera, graphics: PIXI.Graphics) {
        this.scene = scene;
        this.camera = camera;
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

        for (const entity of this.scene.getRenderables()) {
            entity.render(this.graphics, this.camera);
        }
    }
}
