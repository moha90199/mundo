/**
 * TerrainGenerator.js - Terreno procedural orgánico.
 * Usa FBM + modulación para generar montañas, valles y el cauce de un río.
 * NO usa voxels ni cubos. Normal Maps PBR simulan detalle superficial.
 */
import * as THREE from 'three';
import { SimplexNoise } from '../utils/SimplexNoise.js';

export class TerrainGenerator {
    constructor(scene) {
        this.scene = scene;
        this.size = 2000;              // Tamaño total del mundo
        this.segments = 256;           // Resolución de la grid (no excesiva)
        this.noise = new SimplexNoise(42);
        this.heightData = null;        // Cache de alturas para muestreo
        this.mesh = null;
    }

    /**
     * Calcula la altura en una coordenada (x, z) del mundo.
     * Composición: base + montañas + valles + riverbed.
     */
    getHeightAt(x, z) {
        const scale = 0.0015;
        // Capa base (colinas suaves)
        let h = this.noise.fbm(x * scale, z * scale, 5, 2, 0.5) * 80;
        // Montañas (ruido de baja frecuencia con elevación)
        const mountains = Math.max(0, this.noise.fbm(x * scale * 0.3, z * scale * 0.3, 4, 2, 0.6));
        h += Math.pow(mountains, 2.5) * 250;
        // Río: curva senoidal tallada en el terreno
        const riverCenter = Math.sin(x * 0.004) * 300 + 150;
        const riverDist = Math.abs(z - riverCenter);
        const riverWidth = 40;
        if (riverDist < riverWidth) {
            const t = 1 - riverDist / riverWidth;
            h -= Math.pow(t, 2) * 30; // Tallado profundo
            h = Math.min(h, -2);      // Garantizar cauce bajo
        }
        return h;
    }

    /** Obtiene la normal del terreno en una posición (para placement) */
    getNormalAt(x, z) {
        const e = 1;
        const hL = this.getHeightAt(x - e, z);
        const hR = this.getHeightAt(x + e, z);
        const hD = this.getHeightAt(x, z - e);
        const hU = this.getHeightAt(x, z + e);
        return new THREE.Vector3(hL - hR, 2 * e, hD - hU).normalize();
    }

    async build() {
        const geometry = new THREE.PlaneGeometry(
            this.size, this.size,
            this.segments, this.segments
        );
        geometry.rotateX(-Math.PI / 2);

        const positions = geometry.attributes.position.array;
        const count = positions.length / 3;

        // Deformación de vértices según FBM
        for (let i = 0; i < count; i++) {
            const x = positions[i * 3];
            const z = positions[i * 3 + 2];
            positions[i * 3 + 1] = this.getHeightAt(x, z);
        }
        geometry.computeVertexNormals();

        // MATERIAL PBR con normal map procedural
        const material = new THREE.MeshStandardMaterial({
            color: 0x4a6b3a,
            roughness: 0.95,
            metalness: 0.0,
            flatShading: false,
            // Normal Map simulado con textura procedural (canvas)
            normalMap: this._generateNormalMap(),
            normalScale: new THREE.Vector2(0.6, 0.6)
        });

        this.mesh = new THREE.Mesh(geometry, material);
        this.mesh.receiveShadow = true;
        this.scene.add(this.mesh);
    }

    /**
     * Genera un Normal Map procedural usando canvas.
     * Simula piedras, arena y pasto sin geometría adicional.
     */
    _generateNormalMap() {
        const size = 512;
        const canvas = document.createElement('canvas');
        canvas.width = canvas.height = size;
        const ctx = canvas.getContext('2d');
        const img = ctx.createImageData(size, size);

        for (let y = 0; y < size; y++) {
            for (let x = 0; x < size; x++) {
                const nx = this.noise.fbm(x * 0.05, y * 0.05, 3) * 0.5;
                const ny = this.noise.fbm(x * 0.05 + 100, y * 0.05 + 100, 3) * 0.5;
                const idx = (y * size + x) * 4;
                img.data[idx]     = Math.floor((nx * 0.5 + 0.5) * 255);
                img.data[idx + 1] = Math.floor((ny * 0.5 + 0.5) * 255);
                img.data[idx + 2] = 255;
                img.data[idx + 3] = 255;
            }
        }
        ctx.putImageData(img, 0, 0);
        const texture = new THREE.CanvasTexture(canvas);
        texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
        texture.repeat.set(40, 40);
        return texture;
    }
}