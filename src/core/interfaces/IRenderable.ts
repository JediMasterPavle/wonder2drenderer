import * as PIXI from 'pixi.js';
import { Camera } from '../../camera/Camera';

export interface IRenderable {
    render(graphics: PIXI.Graphics, camera: Camera): void;
    renderSelectionHighlight(graphics: PIXI.Graphics, camera: Camera): void;
}
