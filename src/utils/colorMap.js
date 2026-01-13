/**
 * Maps a magnitude value (0-255) to an RGB color resembling a heat/fire map.
 * Range: Black -> Purple -> Red -> Yellow -> White
 * @param {number} value - Magnitude from 0 to 255
 * @returns {string} - RGB color string 'rgb(r, g, b)'
 */
export const getHeatMapColor = (value) => {
    const normalized = value / 255;
    let r = 0, g = 0, b = 0;

    if (normalized < 0.25) {
        // Black to Purple
        // 0.0 -> 0.25
        // R: 0 -> 128
        // B: 0 -> 128
        const t = normalized / 0.25;
        r = Math.floor(128 * t);
        b = Math.floor(128 * t);
    } else if (normalized < 0.5) {
        // Purple to Red
        // 0.25 -> 0.5
        // R: 128 -> 255
        // B: 128 -> 0
        const t = (normalized - 0.25) / 0.25;
        r = Math.floor(128 + 127 * t);
        b = Math.floor(128 * (1 - t));
    } else if (normalized < 0.75) {
        // Red to Yellow
        // 0.5 -> 0.75
        // R: 255
        // G: 0 -> 255
        const t = (normalized - 0.5) / 0.25;
        r = 255;
        g = Math.floor(255 * t);
    } else {
        // Yellow to White (very hot)
        // 0.75 -> 1.0
        // R: 255, G: 255
        // B: 0 -> 255
        const t = (normalized - 0.75) / 0.25;
        r = 255;
        g = 255;
        b = Math.floor(255 * t);
    }

    return `rgb(${r}, ${g}, ${b})`;
};

// Pre-calculate colors for performance
export const COLOR_PALETTE = new Uint8ClampedArray(256 * 4); // RGBA
for (let i = 0; i < 256; i++) {
    const normalized = i / 255;
    let r = 0, g = 0, b = 0;

    if (normalized < 0.2) {
        // Deep Purple/Black
        r = i * 4;
        b = i * 6;
    } else if (normalized < 0.5) {
        // Reddish Purple
        r = 50 + (normalized - 0.2) * 600;
        b = 100 - (normalized - 0.2) * 300;
    } else if (normalized < 0.8) {
        // Orange/Red
        r = 255;
        g = (normalized - 0.5) * 800;
        b = 0;
    } else {
        // Yellow/White
        r = 255;
        g = 255;
        b = (normalized - 0.8) * 1280;
    }

    // Clamp values
    r = Math.min(255, Math.max(0, Math.floor(r)));
    g = Math.min(255, Math.max(0, Math.floor(g)));
    b = Math.min(255, Math.max(0, Math.floor(b)));

    COLOR_PALETTE[i * 4 + 0] = r;
    COLOR_PALETTE[i * 4 + 1] = g;
    COLOR_PALETTE[i * 4 + 2] = b;
    COLOR_PALETTE[i * 4 + 3] = 255; // Alpha
}
