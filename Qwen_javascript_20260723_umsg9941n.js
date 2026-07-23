/**
 * InstancedVegetation.js - Árboles, rocas y vegetación vía InstancedMesh.
 * MILES de objetos renderizados con UNA SOLA draw call.
 */
import * as THREE from 'three';

export class InstancedVegetation {
    constructor(scene, terrain) {
        this.scene = scene;
        this.terrain = terrain;
        this.instances = new Map();
    }

    /**
     * Spawna N objetos distribuidos por el terreno.
     * Los árboles usan geometría simplificada (cilindro + cono) para bajo coste.
     */
    spawn(count) {
        this._createTrees(Math.floor(count * 0.5));
        this._createRocks(Math.floor(count * 0.3));
        this._createGrass(Math.floor(count * 0.2));
    }

    _createTrees(count) {
        // Geometría compuesta: tronco (cilindro bajo) + copa (cono bajo)
        const trunkGeo = new THREE.CylinderGeometry(0.6, 0.8, 6, 5);
        const topGeo = new THREE.ConeGeometry(3.5, 10, 6);
        topGeo.translate(0, 8, 0);

        // Merge manual de geometrías (una sola draw call por grupo)
        const mergedGeo = this._mergeGeometries(trunkGeo, topGeo);

        const material = new THREE.MeshStandardMaterial({
            color: 0x2d5a2d,
            roughness: 0.9,
            metalness: 0.0
        });

        const instancedMesh = new THREE.InstancedMesh(mergedGeo, material, count);
        instancedMesh.castShadow = true;
        instancedMesh.receiveShadow = true;

        const dummy = new THREE.Object3D();
        let placed = 0;
        const halfSize = this.terrain.size / 2;

        while (placed < count) {
            const x = (Math.random() - 0.5) * this.terrain.size;
            const z = (Math.random() - 0.5) * this.terrain.size;
            const h = this.terrain.getHeightAt(x, z);

            // Regla: no colocar árboles en río o pendientes pronunciadas
            if (h < -1) continue;
            const normal = this.terrain.getNormalAt(x, z);
            if (normal.y < 0.85) continue; // Pendiente > 30°

            dummy.position.set(x, h, z);
            const scale = 0.8 + Math.random() * 0.8;
            dummy.scale.set(scale, scale, scale);
            dummy.rotation.y = Math.random() * Math.PI * 2;
            dummy.updateMatrix();
            instancedMesh.setMatrixAt(placed, dummy.matrix);

            // Color por instancia (variación natural)
            instancedMesh.setColorAt(placed, new THREE.Color().setHSL(
                0.25 + Math.random() * 0.08,
                0.5 + Math.random() * 0.3,
                0.2 + Math.random() * 0.15
            ));
            placed++;
        }

        instancedMesh.instanceMatrix.needsUpdate = true;
        if (instancedMesh.instanceColor) instancedMesh.instanceColor.needsUpdate = true;
        this.scene.add(instancedMesh);
        this.instances.set('trees', instancedMesh);
    }

    _createRocks(count) {
        const geo = new THREE.DodecahedronGeometry(2, 0); // Poliedro bajo
        const mat = new THREE.MeshStandardMaterial({
            color: 0x777777,
            roughness: 0.95,
            metalness: 0.05,
            normalMap: this.terrain.mesh?.material.normalMap, // Reutiliza normal map
            normalScale: new THREE.Vector2(1.2, 1.2)
        });

        const instancedMesh = new THREE.InstancedMesh(geo, mat, count);
        instancedMesh.castShadow = true;
        instancedMesh.receiveShadow = true;

        const dummy = new THREE.Object3D();
        for (let i = 0; i < count; i++) {
            const x = (Math.random() - 0.5) * this.terrain.size;
            const z = (Math.random() - 0.5) * this.terrain.size;
            const h = this.terrain.getHeightAt(x, z);
            dummy.position.set(x, h - 0.5, z);
            const scale = 0.5 + Math.random() * 2.5;
            dummy.scale.set(scale, scale * 0.7, scale);
            dummy.rotation.set(Math.random(), Math.random(), Math.random());
            dummy.updateMatrix();
            instancedMesh.setMatrixAt(i, dummy.matrix);
        }
        instancedMesh.instanceMatrix.needsUpdate = true;
        this.scene.add(instancedMesh);
        this.instances.set('rocks', instancedMesh);
    }

    _createGrass(count) {
        // Hierba como puntos renderizados (PointsMaterial) - ultra ligero
        const positions = new Float32Array(count * 3);
        for (let i = 0; i < count; i++) {
            const x = (Math.random() - 0.5) * this.terrain.size;
            const z = (Math.random() - 0.5) * this.terrain.size;
            const h = this.terrain.getHeightAt(x, z);
            positions[i * 3] = x;
            positions[i * 3 + 1] = h + 0.5;
            positions[i * 3 + 2] = z;
        }
        const geo = new THREE.BufferGeometry();
        geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
        const mat = new THREE.PointsMaterial({
            color: 0x3a7a2a, size: 1.5, sizeAttenuation: true
        });
        this.scene.add(new THREE.Points(geo, mat));
    }

    /** Merge simple de dos geometrías (tronco + copa) */
    _mergeGeometries(g1, g2) {
        const positions1 = g1.attributes.position.array;
        const positions2 = g2.attributes.position.array;
        const merged = new Float32Array(positions1.length + positions2.length);
        merged.set(positions1, 0);
        merged.set(positions2, positions1.length);
        const geo = new THREE.BufferGeometry();
        geo.setAttribute('position', new THREE.BufferAttribute(merged, 3));
        geo.computeVertexNormals();
        return geo;
    }
}