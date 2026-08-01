/**
 * FogSystem.js - Sistema de niebla exponencial dinámico.
 * Sincroniza el color de la niebla con el fondo del cielo (DayNightCycle)
 * y ajusta la densidad en función de la altitud de la cámara.
 */
import * as THREE from 'three';

export class FogSystem {
    constructor(scene) {
        this.scene = scene;
        // Color por defecto inicializado al tono diurno del cielo
        this.fogColor = new THREE.Color(0x87CEEB);
        this.scene.fog = new THREE.FogExp2(this.fogColor, 0.0015);
    }

    update(cameraPosition) {
        // Armonizar el color de la niebla con el fondo dinámico del ciclo día/noche
        if (this.scene.background && this.scene.background.isColor) {
            this.scene.fog.color.copy(this.scene.background);
        }

        // Variación sutil de la densidad según la altura de la cámara (niebla más densa en valles)
        const baseDensity = 0.0015;
        const heightFactor = Math.max(0.1, 1.0 - (cameraPosition.y / 800));
        this.scene.fog.density = baseDensity * heightFactor;
    }
}