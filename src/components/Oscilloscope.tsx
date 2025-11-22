import React, { useEffect, useRef } from 'react';
import { useStore } from '../store/store';

export const Oscilloscope = () => {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const sliders = useStore(state => state.sliders);

    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        let animationId: number;
        let time = 0;

        const draw = () => {
            const width = canvas.width;
            const height = canvas.height;

            // Clear with fade effect
            ctx.fillStyle = 'rgba(0, 0, 0, 0.2)';
            ctx.fillRect(0, 0, width, height);

            ctx.beginPath();
            ctx.strokeStyle = 'var(--accent-glow)';
            ctx.lineWidth = 2;

            // Get relevant slider values
            const speed = 0.1 + sliders[1] * 0.5; // Speed
            const noise = sliders[3]; // Noise
            const scale = 1.0 + sliders[2]; // Scale

            for (let x = 0; x < width; x++) {
                // Normalized x from 0 to 1
                const nx = x / width;

                // Base sine wave
                let y = Math.sin(nx * 10 * scale + time * speed);

                // Add noise modulation
                y += Math.sin(nx * 20 * scale - time * speed * 2) * noise;

                // Map to canvas height
                const cy = height / 2 + y * (height / 4);

                if (x === 0) ctx.moveTo(x, cy);
                else ctx.lineTo(x, cy);
            }

            ctx.stroke();

            time += 0.1;
            animationId = requestAnimationFrame(draw);
        };

        draw();

        return () => cancelAnimationFrame(animationId);
    }, [sliders]);

    return (
        <canvas
            ref={canvasRef}
            width={300}
            height={60}
            style={{
                width: '100%',
                height: '60px',
                background: 'rgba(0,0,0,0.5)',
                border: '1px solid rgba(255,255,255,0.1)',
                marginBottom: '1rem',
                borderRadius: '4px'
            }}
        />
    );
};
