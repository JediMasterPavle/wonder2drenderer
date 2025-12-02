export const TransformConfig = {
    // Handle visual settings
    HANDLE_SIZE: 8,
    HANDLE_COLOR: 0xffffff,
    HANDLE_HOVER_COLOR: 0x00ff00,

    // Rotation handle settings
    ROTATE_HANDLE_DISTANCE: 50,
    ROTATE_HANDLE_SIZE: 10,

    // Transform constraints
    MIN_ENTITY_SIZE: 10, // Minimum width/height when resizing
} as const;
