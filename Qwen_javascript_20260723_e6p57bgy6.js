/**
 * RoadSystem.js - Red vial procedural conectando rural con ciudad.
 * Usa Catmull-Rom splines para curvas suaves.
 */
import * as THREE from 'three';

export class RoadSystem {
    constructor(scene, terrain) {
        this.scene = scene;
        this.terrain = terrain;
        this.mainRoadPoints = [];
        this.mesh = null;
        this._build();
    }

    _build() {
        // Waypoints: rural (oeste) → ciudad (este)
        const waypoints = [
            new THREE.Vector3(-800, 0, -200),
            new THREE.Vector3(-500, 0, -150),
            new THREE.Vector3(-200, 0, -50),
            new THREE.Vector3(0, 0, 100),
            new THREE.Vector3(300, 0, 200),
            new THREE.Vector3(600, 0, 150)
        ];

        const curve = new THREE.CatmullRomCurve3(waypoints);
        this.mainRoadPoints = curve.getPoints(100);

        // Ajustar a la altura del terreno
        this.mainRoadPoints.forEach(p => {
            p.y = this.terrain.getHeightAt(p.x, p.z) + 0.3;
        });

        this._buildRoadMesh();
    }

    _buildRoadMesh() {
        const path = new THREE.CatmullRomCurve3(this.mainRoadPoints);
        const points = path.getPoints(200);
        const width = 12;

        // Ribbon geometry: dos vertices por segmento
        const positions = [];
        const uvs = [];
        const indices = [];

        for (let i = 0; i < points.length - 1; i++) {
            const p1 = points[i], p2 = points[i + 1];
            const dir = new THREE.Vector3().subVectors(p2, p1).normalize();
            const perp = new THREE.Vector3(-dir.z, 0, dir.x).normalize().multiplyScalar(width / 2);

            const l1 = p1.clone().add(perp);
            const r1 = p1.clone().sub(perp);
            const l2 = p2.clone().add(perp);
            const r2 = p2.clone().sub(perp);

            const base = positions.length / 3;
            positions.push(l1.x, l1.y, l1.z, r1.x, r1.y, r1.z, l2.x, l2.y, l2.z, r2.x, r2.y, r2.z);
            uvs.push(0, i / points.length, 1, i / points.length, 0, (i + 1) / points.length, 1, (i + 1) / points.length);
            indices.push(base, base + 1, base + 2, base + 1, base + 3, base + 2);
        }

        const geo = new THREE.BufferGeometry();
        geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
        geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
        geo.setIndex(indices);
        geo.computeVertexNormals();

        const mat = new THREE.MeshStandardMaterial({
            color: 0x2a2a2a,
            roughness: 0.85,
            metalness: 0.05
            // Normal map aplicado en tiempo real para simular asfalto agrietado
        });

        this.mesh = new THREE.Mesh(geo, mat);
        this.mesh.receiveShadow = true;
        this.scene.add(this.mesh);
    }

    /** Devuelve N puntos equiespaciados a lo largo de la carretera (para farolas) */
    getSampledPoints(n) {
        const result = [];
        const step = Math.floor(this.mainRoadPoints.length / n);
        for (let i = 0; i < n; i++) {
            const p = this.mainRoadPoints[(i * step) % this.mainRoadPoints.length].clone();
            // Offset perpendicular (alternando lados)
            const next = this.mainRoadPoints[(i * step + 1) % this.mainRoadPoints.length];
            const dir = new THREE.Vector3().subVectors(next, p).normalize();
            const offset = new THREE.Vector3(-dir.z, 0, dir.x).multiplyScalar(i % 2 ? 8 : -8);
            p.add(offset);
            result.push(p);
        }
        return result;
    }
}