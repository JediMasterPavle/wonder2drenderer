export interface ISelectable {
    readonly id: string;
    readonly type: string;

    containsPoint(worldX: number, worldY: number): boolean;
    getBounds(): { minX: number; minY: number; maxX: number; maxY: number; width: number; height: number };
    getWorldTransform(): { tx: number; ty: number; rot: number };
}
