import type { ISelectable } from '../core/interfaces/ISelectable';
import type { ITransformable } from '../core/interfaces/ITransformable';

// Some events I though about 
export type EventType =
    | 'selection:changed'
    | 'transform:start'
    | 'transform:update'
    | 'transform:end'
    | 'camera:moved'
    | 'camera:zoomed';


// Some data examples what each event type will have
export interface EventPayload {
    'selection:changed': { selected: ISelectable[] };
    'transform:start': { target: ITransformable; type: 'drag' | 'resize' | 'rotate' };
    'transform:update': { target: ITransformable };
    'transform:end': { target: ITransformable };
    'camera:moved': { x: number; y: number };
    'camera:zoomed': { zoom: number; focusX: number; focusY: number };
}

export class EventBus {
    private listeners: Map<EventType, Set<(payload: any) => void>> = new Map();

    // For Subscrubing to EventBus
    on<T extends EventType>(event: T, callback: (payload: EventPayload[T]) => void): void {
        if (!this.listeners.has(event)) {
            this.listeners.set(event, new Set());
        }
        this.listeners.get(event)!.add(callback);
    }

    // For Un-Subscribing to EventBus
    off<T extends EventType>(event: T, callback: (payload: EventPayload[T]) => void): void {
        this.listeners.get(event)?.delete(callback);
    }

    // For Publishing Events to EventBus
    emit<T extends EventType>(event: T, payload: EventPayload[T]): void {
        this.listeners.get(event)?.forEach(callback => callback(payload));
    }
}
