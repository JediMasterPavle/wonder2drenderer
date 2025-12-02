export const DiagnosticsConfig = {
    // Debug panel settings
    PANEL_WIDTH: 300,
    PANEL_BACKGROUND_COLOR: 0x000000,
    PANEL_BACKGROUND_ALPHA: 0.7,
    PANEL_TEXT_COLOR: 0xffffff,
    PANEL_PADDING: 10,
    PANEL_LINE_HEIGHT: 20,

    // Performance monitoring
    FPS_SAMPLE_SIZE: 60, // Number of frames to average
    FPS_UPDATE_INTERVAL: 500, // Update FPS display every 500ms

    // Visual debug settings
    SHOW_BOUNDS: true,
    SHOW_GRID: false,
    GRID_SIZE: 50,
    GRID_COLOR: 0x333333,
} as const;
