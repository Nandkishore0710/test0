import React, { useEffect, useRef } from 'react';

const StarBackground = () => {
    const canvasRef = useRef(null);

    useEffect(() => {
        const canvas = canvasRef.current;
        const ctx = canvas.getContext('2d');

        let width = window.innerWidth;
        let height = window.innerHeight;
        let scrollY = window.scrollY;

        const setCanvasSize = () => {
            const dpr = window.devicePixelRatio || 1;
            width = window.innerWidth;
            height = window.innerHeight;

            canvas.width = width * dpr;
            canvas.height = height * dpr;

            canvas.style.width = `${width}px`;
            canvas.style.height = `${height}px`;

            // Reset transform and apply DPR scale once
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

            console.log(`[STARS] Canvas context reset: ${width}x${height} @ ${dpr}x`);
        };

        const handleScroll = () => {
            scrollY = window.scrollY;
        };

        setCanvasSize();
        window.addEventListener('resize', setCanvasSize);
        window.addEventListener('scroll', handleScroll);

        // Data for Indian Rashi Constellations
        const constellationsData = [
            { name: 'MESHA', points: [[10, 20], [30, 10], [50, 25], [40, 45]], links: [[0, 1], [1, 2], [2, 3]] },
            { name: 'VRISHABHA', points: [[20, 10], [40, 20], [50, 40], [30, 50], [10, 40]], links: [[0, 1], [1, 2], [2, 3], [3, 0]] },
            { name: 'MITHUN', points: [[10, 10], [50, 10], [10, 50], [50, 50]], links: [[0, 1], [0, 2], [1, 3], [2, 3]] },
            { name: 'KARK', points: [[20, 20], [40, 10], [60, 20], [40, 40]], links: [[0, 1], [1, 2], [1, 3]] },
            { name: 'SIMHA', points: [[10, 40], [30, 10], [60, 10], [80, 40], [60, 60], [30, 60]], links: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 0]] },
            { name: 'KANYA', points: [[10, 10], [30, 20], [50, 10], [30, 50], [50, 40]], links: [[0, 1], [1, 2], [1, 3], [3, 4]] },
            { name: 'TULA', points: [[10, 30], [50, 10], [90, 30], [50, 70]], links: [[0, 1], [1, 2], [0, 3], [2, 3]] },
            { name: 'VRISHCHIK', points: [[10, 10], [30, 10], [40, 30], [30, 50], [10, 60], [20, 80]], links: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5]] },
            { name: 'DHANU', points: [[10, 50], [40, 50], [70, 20], [70, 80]], links: [[0, 1], [1, 2], [1, 3]] },
            { name: 'MAKAR', points: [[10, 10], [50, 10], [80, 40], [40, 60]], links: [[0, 1], [1, 2], [2, 3], [3, 0]] },
            { name: 'KUMBH', points: [[10, 10], [30, 30], [10, 50], [30, 70], [50, 50]], links: [[0, 1], [1, 2], [2, 3], [3, 4]] },
            { name: 'MEEN', points: [[10, 10], [40, 40], [10, 70], [70, 10], [100, 40]], links: [[0, 1], [1, 2], [1, 3], [3, 4]] }
        ];

        const stars = [];
        const numStars = 200;
        const entities = [];

        // Initialize Stars with normalized coordinates
        for (let i = 0; i < numStars; i++) {
            stars.push({
                nx: Math.random(), // Normalized X
                ny: Math.random(), // Normalized Y
                radius: Math.random() * 1.5,
                alpha: Math.random(),
                speed: Math.random() * 0.0005 + 0.0002, // Relative speed
                direction: Math.random() > 0.5 ? 1 : -1,
                scrollFactor: Math.random() * 0.5 + 0.1,
                isBlinking: Math.random() > 0.8,
                blinkSpeed: Math.random() * 0.08 + 0.03
            });
        }

        // Initialize Constellation Entities with normalized coordinates
        for (let i = 0; i < constellationsData.length; i++) {
            entities.push({
                nx: Math.random(),
                ny: Math.random(),
                ...constellationsData[i],
                size: Math.random() * 50 + 150,
                alpha: Math.random() * 0.3 + 0.4,
                speed: Math.random() * 0.0001 + 0.0001, // Relative speed
                direction: Math.random() > 0.5 ? 1 : -1,
                scrollFactor: Math.random() * 0.2 + 0.1,
                pulse: Math.random() * Math.PI,
                pulseSpeed: Math.random() * 0.01 + 0.005
            });
        }

        let animationFrameId;

        const animate = () => {
            ctx.clearRect(0, 0, width, height);

            // Draw background gradient
            const gradient = ctx.createLinearGradient(0, 0, 0, height);
            gradient.addColorStop(0, '#0B0B15');
            gradient.addColorStop(1, '#1A1A40');
            ctx.fillStyle = gradient;
            ctx.fillRect(0, 0, width, height);

            // Draw Stars
            stars.forEach(star => {
                const x = star.nx * width;
                const baseY = star.ny * height;
                let visibleY = (baseY - scrollY * star.scrollFactor);

                // Wrap around viewport height
                visibleY = ((visibleY % height) + height) % height;

                ctx.save();
                ctx.beginPath();
                ctx.arc(x, visibleY, star.radius, 0, Math.PI * 2);

                if (star.isBlinking) {
                    star.alpha += star.blinkSpeed * star.direction;
                    if (star.alpha >= 1 || star.alpha <= 0.05) star.direction *= -1;
                    ctx.shadowBlur = 12;
                    ctx.shadowColor = "white";
                } else {
                    star.alpha += 0.005 * star.direction; // Fixed blink logic
                    if (star.alpha >= 0.7 || star.alpha <= 0.1) star.direction *= -1;
                    ctx.shadowBlur = 0;
                }

                ctx.fillStyle = `rgba(255, 255, 255, ${Math.max(0, star.alpha)})`;
                ctx.fill();
                ctx.restore();

                // Move in normalized space
                star.ny -= star.speed;
                if (star.ny < 0) star.ny = 1;
            });

            // Draw Constellation Entities
            entities.forEach(entity => {
                const x = entity.nx * width;
                const baseY = entity.ny * height;
                let visibleY = (baseY - scrollY * entity.scrollFactor);

                // Wrap with buffer for size
                const buffer = entity.size;
                visibleY = (((visibleY + buffer) % (height + 2 * buffer)) + (height + 2 * buffer)) % (height + 2 * buffer) - buffer;

                entity.pulse += entity.pulseSpeed;
                const currentAlpha = (Math.sin(entity.pulse) * 0.15 + 0.45);

                ctx.save();
                ctx.translate(x, visibleY);

                // Draw Links
                ctx.beginPath();
                ctx.strokeStyle = `rgba(255, 255, 255, ${currentAlpha * 0.45})`;
                ctx.lineWidth = 1.2;
                entity.links.forEach(([startIdx, endIdx]) => {
                    const start = entity.points[startIdx];
                    const end = entity.points[endIdx];
                    ctx.moveTo(start[0] * entity.size / 100, start[1] * entity.size / 100);
                    ctx.lineTo(end[0] * entity.size / 100, end[1] * entity.size / 100);
                });
                ctx.stroke();

                // Draw Stars in Constellation
                entity.points.forEach(point => {
                    ctx.beginPath();
                    ctx.arc(point[0] * entity.size / 100, point[1] * entity.size / 100, 2.8, 0, Math.PI * 2);
                    ctx.fillStyle = `rgba(255, 255, 255, ${currentAlpha * 1.1})`;
                    ctx.shadowBlur = 18;
                    ctx.shadowColor = "white";
                    ctx.fill();
                });

                // Draw Name
                ctx.font = `bold ${entity.size / 6.5}px Cinzel, serif`;
                ctx.fillStyle = `rgba(244, 208, 63, ${currentAlpha * 0.9})`;
                ctx.shadowBlur = 12;
                ctx.shadowColor = "rgba(244, 208, 63, 0.4)";
                ctx.textAlign = 'center';
                ctx.textBaseline = 'top';
                ctx.fillText(entity.name, entity.size / 2, entity.size * 1.15);

                ctx.restore();

                // Move in normalized space
                entity.ny -= entity.speed;
                if (entity.ny < -0.2) entity.ny = 1.2;
            });

            animationFrameId = requestAnimationFrame(animate);
        };

        animate();

        return () => {
            window.removeEventListener('resize', setCanvasSize);
            window.removeEventListener('scroll', handleScroll);
            cancelAnimationFrame(animationFrameId);
        };
    }, []);

    return (
        <canvas
            ref={canvasRef}
            className="fixed top-0 left-0 w-full h-full -z-10 pointer-events-none"
        />
    );
};

export default StarBackground;
