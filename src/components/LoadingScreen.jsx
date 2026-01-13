import React, { useEffect, useRef } from 'react';

const LoadingScreen = ({ isLoaded }) => {
    const canvasRef = useRef(null);
    // Keep start time ref for consistant wave motion even if re-renders
    const startTimeRef = useRef(Date.now());

    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;

        const ctx = canvas.getContext('2d');
        let animationFrameId;
        let particles = [];

        const resize = () => {
            canvas.width = window.innerWidth;
            canvas.height = window.innerHeight;
        };
        window.addEventListener('resize', resize);
        resize();

        // Particle class
        class Particle {
            constructor() {
                this.x = Math.random() * canvas.width;
                this.y = Math.random() * canvas.height;
                this.size = Math.random() * 2 + 0.5;
                this.speedX = Math.random() * 2 - 1;
                this.speedY = Math.random() * 2 - 1;
                this.life = Math.random() * 100;
                this.maxLife = 100 + Math.random() * 100;
                this.color = `hsl(${Math.random() * 60 + 240}, 100%, 70%)`; // Blue-Purple range
            }

            update() {
                this.x += this.speedX;
                this.y += this.speedY;

                // Wave motion influence
                this.y += Math.sin(this.x * 0.01 + Date.now() * 0.002) * 0.5;

                this.life++;
                if (this.life > this.maxLife) {
                    this.x = Math.random() * canvas.width;
                    this.y = Math.random() * canvas.height;
                    this.life = 0;
                }

                // Wrap around
                if (this.x > canvas.width) this.x = 0;
                if (this.x < 0) this.x = canvas.width;
                if (this.y > canvas.height) this.y = 0;
                if (this.y < 0) this.y = canvas.height;
            }

            draw() {
                ctx.beginPath();
                const opacity = Math.sin((this.life / this.maxLife) * Math.PI);
                ctx.fillStyle = this.color.replace(')', `, ${opacity})`);
                ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
                ctx.fill();

                // Glow
                ctx.shadowBlur = 10;
                ctx.shadowColor = this.color;
            }
        }

        // Initialize particles
        for (let i = 0; i < 150; i++) {
            particles.push(new Particle());
        }

        const render = () => {
            ctx.fillStyle = 'rgba(0, 0, 0, 0.1)'; // Trail effect
            ctx.fillRect(0, 0, canvas.width, canvas.height);

            // Draw Wave
            ctx.beginPath();
            ctx.moveTo(0, canvas.height / 2);
            for (let i = 0; i < canvas.width; i += 10) {
                ctx.lineTo(i, canvas.height / 2 + Math.sin(i * 0.01 + Date.now() * 0.005) * 100 * Math.sin(Date.now() * 0.001));
            }
            ctx.strokeStyle = 'rgba(255, 255, 255, 0.1)';
            ctx.lineWidth = 2;
            ctx.stroke();

            // Connecting lines
            particles.forEach((p, index) => {
                p.update();
                p.draw();

                // Connect near particles
                for (let j = index + 1; j < particles.length; j++) {
                    const p2 = particles[j];
                    const dx = p.x - p2.x;
                    const dy = p.y - p2.y;
                    const dist = Math.sqrt(dx * dx + dy * dy);
                    if (dist < 100) {
                        ctx.beginPath();
                        ctx.strokeStyle = `rgba(100, 100, 255, ${0.1 * (1 - dist / 100)})`;
                        ctx.lineWidth = 0.5;
                        ctx.moveTo(p.x, p.y);
                        ctx.lineTo(p2.x, p2.y);
                        ctx.stroke();
                    }
                }
            });

            ctx.shadowBlur = 0;

            animationFrameId = requestAnimationFrame(render);
        };

        render();

        return () => {
            window.removeEventListener('resize', resize);
            cancelAnimationFrame(animationFrameId);
        };
    }, []); // Run once on mount

    return (
        <div style={{ position: 'fixed', top: 0, left: 0, width: '100%', height: '100%', background: '#000', zIndex: 0, overflow: 'hidden' }}>
            <canvas ref={canvasRef}
                style={{
                    position: 'absolute', top: 0, left: 0,
                    transition: 'filter 1.5s ease-in-out, opacity 1.5s ease-in-out',
                    filter: isLoaded ? 'blur(10px) brightness(0.4)' : 'none',
                    opacity: 1
                }}
            />

            <div style={{
                position: 'fixed', top: 0, left: 0, width: '100%', height: '100%',
                display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', color: '#fff',
                transition: 'opacity 1s ease-in-out',
                opacity: isLoaded ? 0 : 1,
                pointerEvents: 'none',
                zIndex: 10
            }}>
                <h1 style={{ fontSize: '3rem', fontWeight: 700, letterSpacing: '0.1em', background: 'linear-gradient(to right, #60a5fa, #c084fc, #f472b6)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', marginBottom: '1rem' }}>
                    SonicViz
                </h1>
                <p style={{ opacity: 0.7, fontSize: '0.9rem', letterSpacing: '0.2em' }}>ANALYZING FREQUENCIES</p>
            </div>
        </div>
    );
};

export default LoadingScreen;
