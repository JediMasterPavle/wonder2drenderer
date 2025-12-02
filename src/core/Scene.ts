import type { IEntity } from "./interfaces/IEntity";

export class Scene {
    private entities: IEntity[] = [];

    update(delta: number): void {
        for (const entity of this.entities) {
            entity.update(delta);
        }
    }

    addEntity(entity: IEntity): void {
        this.entities.push(entity);
    }

    getSelectables(): IEntity[] {
        return this.entities;
    }

    getRenderables(): IEntity[] {
        return this.entities;
    }

    getTransformables(): IEntity[] {
        return this.entities;
    }

    getEntities(): IEntity[] {
        return [...this.entities];
    }
}
