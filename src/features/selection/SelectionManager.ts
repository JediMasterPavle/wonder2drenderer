import type { EventBus } from '../../events/EventBus';
import type { IEntity } from '../../core/interfaces/IEntity';
import { Bounds } from '../../math/geometry/Bounds';

export type Selectable = IEntity;

export class SelectionManager {
    private selected: Set<Selectable> = new Set();
    private eventBus: EventBus | null = null;

    public select(item: Selectable, multiSelect: boolean = false): void {
        if (!multiSelect) {
            this.clearSelection();
        }
        this.selected.add(item);
        this.notifySelection();
    }

    public deselect(item: Selectable): void {
        this.selected.delete(item);
        this.notifySelection();
    }

    public clearSelection(): void {
        this.selected.clear();
        this.notifySelection();
    }

    public isSelected(item: Selectable): boolean {
        return this.selected.has(item);
    }

    public getSelected(): Selectable[] {
        return Array.from(this.selected);
    }

    public hasSelection(): boolean {
        return this.selected.size > 0;
    }

    private notifySelection(): void {
        if (this.eventBus) {
            this.eventBus.emit('selection:changed', {
                selected: this.getSelected()
            });
        }
    }

    public setEventBus(eventBus: EventBus): void {
        this.eventBus = eventBus;
    }

    public getSelectionCount(): number {
        return this.selected.size;
    }

    public getSelectionBounds(): { minX: number; minY: number; maxX: number; maxY: number } | null {
        if (this.selected.size === 0) return null;

        const allBounds = Array.from(this.selected).map(item => {
            const bounds = item.getBounds();
            return { minX: bounds.minX, maxX: bounds.maxX, minY: bounds.minY, maxY: bounds.maxY };
        });

        let aggregateBounds = allBounds[0];
        for (let i = 1; i < allBounds.length; i++) {
            aggregateBounds = Bounds.union(aggregateBounds, allBounds[i]);
        }

        return aggregateBounds;
    }
}
