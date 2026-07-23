/**
 * PerformanceMonitor.js - HUD en tiempo real.
 * Muestra FPS, draw calls, triángulos, memoria.
 */
export class PerformanceMonitor {
    constructor(renderer) {
        this.renderer = renderer;
        this.hud = document.getElementById('hud');
        this.lastTime = performance.now();
        this.frames = 0;
    }

    update() {
        this.frames++;
        const now = performance.now();
        if (now - this.lastTime >= 500) {
            const fps = Math.round(this.frames * 1000 / (now - this.lastTime));
            const info = this.renderer.info;
            this.hud.innerHTML = `
                <strong>WORLD ENGINE</strong><br>
                FPS: <span style="color:${fps >= 55 ? '#0f0' : '#ff0'}">${fps}</span><br>
                Draw Calls: ${info.render.calls}<br>
                Triángulos: ${(info.render.triangles / 1000).toFixed(1)}K<br>
                Texturas: ${info.memory.textures}<br>
                Geometrías: ${info.memory.geometries}
            `;
            this.frames = 0;
            this.lastTime = now;
        }
    }
}