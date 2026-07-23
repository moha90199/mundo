/**
 * RainParticles.js - Lluvia con sistema de partículas ligero (BufferGeometry).
 * Ajusta roughness del terreno para efecto asfalto mojado.
 */
import * as THREE from 'three';

export class RainParticles {
    constructor(scene) {
        this.scene = scene;
        this.active = false;
        this.count = 5000;
        this.velocity = 150;

        const positions = new Float32Array(this.count * 3);
        const velocities = new Float32Array(this.count);
        for (let i = 0; i < this.count; i++) {
            positions[i * 3] = (Math.random() - 0.5) * 600;
            positions[i * 3 + 1] = Math.random() * 300;
            positions[i * 3 + 2] = (Math.random() - 0.5) * 600;
            velocities[i] = 0.8 + Math.random() * 0.4;
        }

        const geo = new THREE.BufferGeometry();
        geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
        this.velocities = velocities;

        // Partículas alargadas (líneas) para sensación de velocidad
        const mat = new THREE.PointsMaterial({
            color: 0xaaddff,
            size: 1.5,
            transparent: true,
            opacity: 0.6,
            sizeAttenuation: true
        });

        this.points = new THREE.Points(geo, mat);
        this.points.visible = false;
        this.scene.add(this.points);

        // Toggle con tecla T
        document.addEventListener('keydown', (e) => {
            if (e.code === 'KeyT') this.toggle();
        });
    }

    toggle() {
        this.active = !this.active;
        this.points.visible = this.active;
        // Efecto de asfalto mojado: reduce roughness global
        this.scene.traverse(obj => {
            if (obj.isMesh && obj.material?.roughness !== undefined) {
                obj.material.roughness = this.active ? 0.3 : 0.9;
                obj.material.metalness = this.active ? 0.4 : 0.0;
                obj.material.needsUpdate = true;
            }
        });
    }

    update(delta, camera) {
        if (!this.active) return;
        const positions = this.points.geometry.attributes.position.array;
        for (let i = 0; i < this.count; i++) {
            positions[i * 3 + 1] -= this.velocity * delta * this.velocities[i];
            // Respawn cuando toca el suelo
            if (positions[i * 3 + 1] < 0) {
                positions[i * 3] = camera.position.x + (Math.random() - 0.5) * 600;
                positions[i * 3 + 1] = 250 + Math.random() * 50;
                positions[i * 3 + 2] = camera.position.z + (Math.random() - 0.5) * 600;
            }
        }
        this.points.geometry.attributes.position.needsUpdate = true;
    }
}