import { Scene } from '../core/Scene';
import { Polygon } from '../core/elements/Polygon';
import { Point } from '../core/elements/Point';

export function setupScene(scene: Scene): void {
    const rectEntity = new Polygon();
    rectEntity.x = 400;
    rectEntity.y = 300;
    rectEntity.addVertex(new Point(-50, -50));
    rectEntity.addVertex(new Point(50, -50));
    rectEntity.addVertex(new Point(50, 50));
    rectEntity.addVertex(new Point(-50, 50));
    scene.addEntity(rectEntity);

    const rect2Entity = new Polygon();
    rect2Entity.x = 600;
    rect2Entity.y = 400;
    rect2Entity.addVertex(new Point(-30, -30));
    rect2Entity.addVertex(new Point(30, -30));
    rect2Entity.addVertex(new Point(30, 30));
    rect2Entity.addVertex(new Point(-30, 30));
    scene.addEntity(rect2Entity);

    const node1 = new Point(200, 150);
    scene.addEntity(node1);

    const node2 = new Point(100, 500);
    scene.addEntity(node2);

    const node3 = new Point(700, 200);
    scene.addEntity(node3);

    const node4 = new Point(650, 500);
    scene.addEntity(node4);

    const movingNode = new Point(400, 100);
    movingNode.vx = 0.05;
    movingNode.vy = 0.02;
    scene.addEntity(movingNode);
}