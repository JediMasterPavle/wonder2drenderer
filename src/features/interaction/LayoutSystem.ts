export class LayoutSystem {
    public snapToGrid(x: number, y: number, gridSize: number): { x: number; y: number } {
        return {
            x: Math.round(x / gridSize) * gridSize,
            y: Math.round(y / gridSize) * gridSize
        };
    }
}
