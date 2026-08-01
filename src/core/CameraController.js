/**
 * CameraController.js - Control de cámara híbrido (vuelo / tercera persona).
 * Usa Euler angles para simplicidad y suavizado de movimiento.
 */
import * as THREE from 'three';

export class CameraController {
    constructor(camera, domElement) {
        this.camera = camera;
        this.dom = domElement;

        this.speed = 120;            // unidades/seg
        this.lookSpeed = 0.0025;
        this.euler = new THREE.Euler(0, 0, 0, 'YXZ');

        this.keys = {};
        this.isLocked = false;

        this._bindEvents();
    }

    _bindEvents() {
        // Pointer Lock para rotación libre
        this.dom.addEventListener('click', () => this.dom.requestPointerLock());
        document.addEventListener('pointerlockchange', () => {
            this.isLocked = document.pointerLockElement === this.dom;
        });

        document.addEventListener('mousemove', (e) => {
            if (!this.isLocked) return;
            this.euler.setFromQuaternion(this.camera.quaternion);
            this.euler.y -= e.movementX * this.lookSpeed;
            this.euler.x -= e.movementY * this.lookSpeed;
            this.euler.x = Math.max(-Math.PI / 2.1, Math.min(Math.PI / 2.1, this.euler.x));
            this.camera.quaternion.setFromEuler(this.euler);
        });

        document.addEventListener('keydown', (e) => this.keys[e.code] = true);
        document.addEventListener('keyup', (e) => this.keys[e.code] = false);

        // Rueda → zoom (modificación del FOV)
        this.dom.addEventListener('wheel', (e) => {
            this.camera.fov = Math.max(25, Math.min(90, this.camera.fov + e.deltaY * 0.05));
            this.camera.updateProjectionMatrix();
        });
    }

    update(delta) {
        const forward = new THREE.Vector3();
        const right = new THREE.Vector3();
        this.camera.getWorldDirection(forward);
        right.crossVectors(forward, this.camera.up).normalize();

        const velocity = new THREE.Vector3();
        if (this.keys['KeyW']) velocity.add(forward);
        if (this.keys['KeyS']) velocity.sub(forward);
        if (this.keys['KeyA']) velocity.sub(right);
        if (this.keys['KeyD']) velocity.add(right);
        if (this.keys['KeyE']) velocity.y += 1;
        if (this.keys['KeyQ']) velocity.y -= 1;

        if (velocity.lengthSq() > 0) {
            velocity.normalize().multiplyScalar(this.speed * delta);
            this.camera.position.add(velocity);
        }
    }
}