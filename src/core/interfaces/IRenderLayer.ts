export interface IRenderLayer {
    readonly name: string;
    readonly zIndex: number;

    update(delta: number): void;
    clear(): void;
}
