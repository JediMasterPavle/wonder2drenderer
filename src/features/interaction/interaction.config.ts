export const InteractionConfig = {
    // Drag settings
    DRAG_THRESHOLD: 3, // Minimum pixels to move before starting drag

    // Double-click settings
    DOUBLE_CLICK_TIME: 300, // Maximum ms between clicks

    // Input debouncing
    MOUSE_MOVE_THROTTLE: 16, // Throttle mouse move events (60 FPS)
} as const;
