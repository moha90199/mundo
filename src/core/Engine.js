/**
 * Engine.js - Configura el pipeline de renderizado optimizado.
 * Prioridad: draw calls mínimos, uso eficiente de GPU.
 */
import * as THREE from 'three';
import { PerformanceMonitor } from './PerformanceMonitor.js';

export class Engine {
    constructor() {
        // RENDERER: WebGL2, antialias desactivado por rendimiento (usamos FXAA vía post)
        this.renderer = new THREE.WebGLRenderer({
            antialias: true,
            powerPreference: 'high-performance',
            stencil: false,
            depth: true
        });
        this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
        this.renderer.setSize(window.innerWidth, window.innerHeight);
        this.renderer.outputColorSpace = THREE.SRGBColorSpace;
        this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
        this.renderer.toneMappingExposure = 1.0;
        
        // Sombras optimizadas: PCFSoft con resolución contenida
        this.renderer.shadowMap.enabled = true;
        this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;

        document.body.appendChild(this.renderer.domElement);

        // SCENA base
        this.scene = new THREE.Scene();
        this.scene.background = new THREE.Color(0x87CEEB);

        // RELOJ para delta time estable
        this.clock = new THREE.Clock();

        // MONITOR DE RENDIMIENTO
        this.performanceMonitor = new PerformanceMonitor(this.renderer);

        window.addEventListener('resize', this._onResize.bind(this));
    }

    _onResize() {
        this.renderer.setSize(window.innerWidth, window.innerHeight);
    }
}