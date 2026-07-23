/**
 * CityLoader.js - Carga modular de edificios (.gltf/.glb) en coordenadas específicas.
 * Soporta fallback a geometría procedural si el asset no existe.
 */
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

export class CityLoader {
    constructor(scene) {
        this.scene = scene;
        this.loader = new GLTFLoader();
        this.buildings = [];
    }

    async load(url) {
        try {
            const gltf = await this.loader.loadAsync(url);
            const model = gltf.scene;
            model.scale.setScalar(2);
            model.position.set(500, 0, 0); // Ubicación de la ciudad
            model.traverse(c => {
                if (c.isMesh) {
                    c.castShadow = true;
                    c.receiveShadow = true;
                }
            });
            this.scene.add(model);
        } catch (e) {
            console.warn('Asset de ciudad no disponible. Usando fallback procedural.', e);
            this._generateProceduralCity();
        }
    }

    /** Fallback: edificios procedurales instanciados */
    _generateProceduralCity() {
        const count = 80;
        const geo = new THREE.BoxGeometry(1, 1, 1);
        const mat = new THREE.MeshStandardMaterial({
            color: 0xcccccc,
            roughness: 0.7,
            metalness: 0.2
        });
        const instancedMesh = new THREE.InstancedMesh(geo, mat, count);
        instancedMesh.castShadow = true;
        instancedMesh.receiveShadow = true;

        const dummy = new THREE.Object3D();
        const grid = 8;
        const spacing = 30;
        const origin = new THREE.Vector3(500, 0, 0);

        let i = 0;
        for (let gx = 0; gx < grid; gx++) {
            for (let gz = 0; gz < grid; gz++) {
                const w = 10 + Math.random() * 10;
                const h = 15 + Math.random() * 50;
                const d = 10 + Math.random() * 10;
                dummy.position.set(
                    origin.x + (gx - grid/2) * spacing,
                    h / 2,
                    origin.z + (gz - grid/2) * spacing
                );
                dummy.scale.set(w, h, d);
                dummy.updateMatrix();
                instancedMesh.setMatrixAt(i, dummy.matrix);
                instancedMesh.setColorAt(i, new THREE.Color().setHSL(0, 0, 0.4 + Math.random() * 0.4));
                i++;
                if (i >= count) break;
            }
            if (i >= count) break;
        }
        instancedMesh.instanceMatrix.needsUpdate = true;
        instancedMesh.instanceColor.needsUpdate = true;
        this.scene.add(instancedMesh);
    }
}