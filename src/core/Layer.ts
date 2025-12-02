import * as PIXI from 'pixi.js';

export class Layer {
    public container: PIXI.Container;
    public order: number;
    public worldSpace: boolean;

    constructor(order: number, worldSpace: boolean = false) {
        this.order = order;
        this.worldSpace = worldSpace;
        this.container = new PIXI.Container();
        this.container.zIndex = order;
        this.container.sortableChildren = true;
    }

    public addGraphics(graphics: PIXI.Graphics): void {
        this.container.addChild(graphics);
    }

    public addText(text: PIXI.Text): void {
        this.container.addChild(text);
    }

    public clear(): void {
        this.container.removeChildren();
    }
}