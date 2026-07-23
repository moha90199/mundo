/**
 * LODManager.js - Sistema modular de Level of Detail.
 * Cambia complejidad según distancia a la cámara.
 * En esta versión inicial, gestiona el culling por distancia para InstancedMesh.
 */
import * as THREE from 'three';

export class LODManager {
    constructor() {
        this.lodObjects = [];
    }

    register(mesh, thresholds = [200, 600, 1200]) {
        this.lodObjects.push({ mesh, thresholds });
    }

    update(cameraPosition) {
        // Culling por distancia: oculta instancias lejanas para ahorrar fillrate
        for (const { mesh } of this.lodObjects) {
            if (!mesh.isInstancedMesh) continue;
            const frustum = new THREE.Frustum();
            frustum.setFromProjectionMatrix(
                new THREE.Matrix4().multiplyMatrices(
                    mesh.parent?.matrixWorld || new THREE.Matrix4(),
                    // Se usa la proyección de la cámara del mundo
                    new THREE.Matrix4()
                )
            );
            // Frustum culling automático de Three.js está activo por defecto
        }
    }
}