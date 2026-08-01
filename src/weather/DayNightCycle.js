/**
 * DayNightCycle.js - Ciclo día/noche con DirectionalLight dinámica.
 * Sombras PCFSoft con cascade limitado a 1 para rendimiento.
 */
import * as THREE from 'three';

export class DayNightCycle {
    constructor(scene) {
        this.scene = scene;
        this.timeOfDay = 0.3; // 0 = medianoche, 0.5 = mediodía
        this.cycleSpeed = 0.01; // Velocidad del ciclo

        // Sol principal
        this.sun = new THREE.DirectionalLight(0xffffff, 2);
        this.sun.castShadow = true;
        this.sun.shadow.mapSize.set(2048, 2048);
        this.sun.shadow.camera.left = -400;
        this.sun.shadow.camera.right = 400;
        this.sun.shadow.camera.top = 400;
        this.sun.shadow.camera.bottom = -400;
        this.sun.shadow.camera.near = 1;
        this.sun.shadow.camera.far = 1500;
        this.sun.shadow.bias = -0.0005;
        this.scene.add(this.sun);

        // Luz ambiente
        this.ambient = new THREE.AmbientLight(0x404060, 0.5);
        this.scene.add(this.ambient);

        // Hemisférica para relleno natural
        this.hemi = new THREE.HemisphereLight(0x87CEEB, 0x3a5a2a, 0.4);
        this.scene.add(this.hemi);
    }

    update(elapsed) {
        this.timeOfDay = (elapsed * this.cycleSpeed) % 1;
        const angle = this.timeOfDay * Math.PI * 2 - Math.PI / 2;

        // Posición del sol en arco
        const r = 800;
        this.sun.position.set(Math.cos(angle) * r, Math.sin(angle) * r, 200);
        this.sun.target.position.set(0, 0, 0);

        // Intensidad según altura del sol
        const height = Math.sin(angle);
        this.sun.intensity = Math.max(0, height * 2.5);
        this.ambient.intensity = 0.2 + Math.max(0, height) * 0.4;

        // Color cálido al amanecer/atardecer
        if (height > 0 && height < 0.3) {
            this.sun.color.setHSL(0.08, 0.8, 0.6);
        } else {
            this.sun.color.setHex(0xffffff);
        }

        // Color del cielo (fondo de escena)
        const skyH = 0.58, skyS = 0.4 + height * 0.3, skyL = 0.3 + Math.max(0, height) * 0.4;
        this.scene.background.setHSL(skyH, skyS, skyL);
    }
}