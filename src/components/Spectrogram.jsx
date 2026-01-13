import React, { useEffect, useRef } from 'react';
import { COLOR_PALETTE } from '../utils/colorMap';

const Spectrogram = ({ analyzer, isPlaying }) => {
    const canvasRef = useRef(null);
    const scrollCanvasRef = useRef(null);
    const requestRef = useRef();

    useEffect(() => {
        if (!scrollCanvasRef.current) {
            scrollCanvasRef.current = document.createElement('canvas');
        }
    }, []);

    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;

        // Set resolution
        const width = canvas.clientWidth;
        const height = canvas.clientHeight;

        // Set actual canvas size to avoid blurring if not set
        if (canvas.width !== width) canvas.width = width;
        if (canvas.height !== height) canvas.height = height;

        const scrollCanvas = scrollCanvasRef.current;
        if (!scrollCanvas) return;

        if (scrollCanvas.width !== width || scrollCanvas.height !== height) {
            scrollCanvas.width = width;
            scrollCanvas.height = height;
            // Fill black initially
            const scrollCtx = scrollCanvas.getContext('2d');
            scrollCtx.fillStyle = '#000';
            scrollCtx.fillRect(0, 0, width, height);
        }

        const ctx = canvas.getContext('2d', { willReadFrequently: true });
        const scrollCtx = scrollCanvas.getContext('2d');

        const draw = () => {
            if (analyzer && isPlaying) {
                const dataArray = analyzer.getFrequencyData();
                if (dataArray) {
                    const speed = 2;

                    // Shift
                    scrollCtx.drawImage(scrollCanvas, speed, 0, width - speed, height, 0, 0, width - speed, height);

                    // Draw new line
                    const imageData = scrollCtx.getImageData(width - speed, 0, speed, height);
                    const pixelData = imageData.data;
                    const binCount = dataArray.length;

                    for (let y = 0; y < height; y++) {
                        const freqIndex = Math.floor(((height - 1 - y) / height) * binCount);
                        const safeIndex = Math.min(Math.max(0, freqIndex), binCount - 1);
                        const value = dataArray[safeIndex];

                        const r = COLOR_PALETTE[value * 4 + 0];
                        const g = COLOR_PALETTE[value * 4 + 1];
                        const b = COLOR_PALETTE[value * 4 + 2];

                        for (let x = 0; x < speed; x++) {
                            const pixelIndex = (y * speed + x) * 4;
                            pixelData[pixelIndex + 0] = r;
                            pixelData[pixelIndex + 1] = g;
                            pixelData[pixelIndex + 2] = b;
                            pixelData[pixelIndex + 3] = 255;
                        }
                    }
                    scrollCtx.putImageData(imageData, width - speed, 0);
                }
            }

            // Render main scroll view
            ctx.fillStyle = '#000';
            ctx.fillRect(0, 0, width, height);
            ctx.drawImage(scrollCanvas, 0, 0);

            // Draw Axis Labels on top
            let maxFreq = 22050; // Default
            if (analyzer && analyzer.audioContext) {
                maxFreq = analyzer.audioContext.sampleRate / 2;
            }

            ctx.font = "12px Inter, sans-serif";
            ctx.textAlign = "right";

            // Draw ticks
            const ticks = 5;
            const xOffset = 35;

            for (let i = 0; i <= ticks; i++) {
                const freq = Math.round((maxFreq / ticks) * i);
                const y = height - ((i / ticks) * height);

                // Tick mark
                ctx.fillStyle = "rgba(255, 255, 255, 0.2)";
                ctx.fillRect(width - xOffset, y, 5, 1);

                // Label
                ctx.fillStyle = "rgba(255, 255, 255, 0.6)";
                const label = freq >= 1000 ? `${(freq / 1000).toFixed(1)}k` : freq;

                // Be careful with y position for text - slightly offset up
                if (i > 0) ctx.fillText(label, width - 6, y + 4);
            }

            // Axis Title: Frequency
            ctx.save();
            ctx.translate(width - 2, height / 2);
            ctx.rotate(-Math.PI / 2);
            ctx.textAlign = "center";
            ctx.fillStyle = "rgba(255, 255, 255, 0.5)";
            ctx.font = "14px Inter, sans-serif";
            ctx.fillText("Frequency (Hz)", 0, 0);
            ctx.restore();

            // Axis Title: Time
            ctx.fillStyle = "rgba(255, 255, 255, 0.5)";
            ctx.textAlign = "right";
            ctx.font = "14px Inter, sans-serif";
            ctx.fillText("Time ->", width - 5, height - 5);

            requestRef.current = requestAnimationFrame(draw);
        };

        requestRef.current = requestAnimationFrame(draw);

        return () => cancelAnimationFrame(requestRef.current);
    }, [isPlaying, analyzer]);

    return (
        <div className="spectrogram-container" style={{ width: '100%', height: '100%', overflow: 'hidden', background: '#000', position: 'relative' }}>
            <canvas
                ref={canvasRef}
                style={{ width: '100%', height: '100%', display: 'block' }}
            />
        </div>
    );
};

export default Spectrogram;
