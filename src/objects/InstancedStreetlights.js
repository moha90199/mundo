/**
 * InstancedStreetlights.js - Farolas a lo largo de las carreteras (instancing).
 */
import * as THREE from 'three';

export class InstancedStreetlights {
    constructor(scene, roadSystem) {
        this.scene = scene;
        this.roadSystem = roadSystem;
    }

    spawnAlongRoads(count) {
        const poleGeo = new THREE.CylinderGeometry(0.3, 0.4, 8, 6);
        poleGeo.translate(0, 4, 0);
        const lampGeo = new THREE.SphereGeometry(0.6, 6, 6);
        lampGeo.translate(0, 8.5, 0);

        // Merged geometries (un draw call total)
        const merged = this._merge(poleGeo, lampGeo);

        const material = new THREE.MeshStandardMaterial({
            color: 0x222222,
            roughness: 0.4,
            metalness: 0.9,
            emissive: 0xffaa33,
            emissiveIntensity: 0.3
        });

        const instancedMesh = new THREE.InstancedMesh(merged, material, count);
        instancedMesh.castShadow = false; // Las farolas no proyectan sombras (costo alto)

        const dummy = new THREE.Object3D();
        const points = this.roadSystem.getSampledPoints(count);

        for (let i = 0; i < count; i++) {
            const p = points[i];
            dummy.position.copy(p);
            dummy.position.y += 0.5;
            dummy.updateMatrix();
            instancedMesh.setMatrixAt(i, dummy.matrix);
        }
        instancedMesh.instanceMatrix.needsUpdate = true;
        this.scene.add(instancedMesh);
    }

    _merge(g1, g2) {
        const p1 = g1.attributes.position.array;
        const p2 = g2.attributes.position.array;
        const merged = new Float32Array(p1.length + p2.length);
        merged.set(p1, 0);
        merged.set(p2, p1.length);
        const geo = new THREE.BufferGeometry();
        geo.setAttribute('position', new THREE.BufferAttribute(merged, 3));
        geo.computeVertexNormals();
        return geo;
    }
}