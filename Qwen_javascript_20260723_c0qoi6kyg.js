/**
 * World Engine 3D - Entry Point
 * Orquesta la inicialización y el game loop principal.
 */
import * as THREE from 'three';
import { Engine } from './src/core/Engine.js';
import { CameraController } from './src/core/CameraController.js';
import { TerrainGenerator } from './src/world/TerrainGenerator.js';
import { RoadSystem } from './src/world/RoadSystem.js';
import { CityLoader } from './src/world/CityLoader.js';
import { InstancedVegetation } from './src/objects/InstancedVegetation.js';
import { InstancedStreetlights } from './src/objects/InstancedStreetlights.js';
import { LODManager } from './src/objects/LODManager.js';
import { DayNightCycle } from './src/weather/DayNightCycle.js';
import { FogSystem } from './src/weather/FogSystem.js';
import { RainParticles } from './src/weather/RainParticles.js';

// ==============================
// INSTANCIACIÓN DE SISTEMAS
// ==============================
const engine = new Engine();
const { scene, renderer, clock } = engine;

const camera = new THREE.PerspectiveCamera(65, window.innerWidth / window.innerHeight, 0.5, 5000);
camera.position.set(0, 150, 300);

const cameraController = new CameraController(camera, renderer.domElement);

// Sistemas del mundo
const terrain = new TerrainGenerator(scene);
const roadSystem = new RoadSystem(scene, terrain);
const cityLoader = new CityLoader(scene);
const vegetation = new InstancedVegetation(scene, terrain);
const streetlights = new InstancedStreetlights(scene, roadSystem);
const lodManager = new LODManager();

// Sistemas de clima
const dayNight = new DayNightCycle(scene);
const fogSystem = new FogSystem(scene);
const rain = new RainParticles(scene);

// ==============================
// GAME LOOP
// ==============================
function animate() {
    requestAnimationFrame(animate);

    const delta = clock.getDelta();
    const elapsed = clock.getElapsedTime();

    // Actualizaciones por sistema (coste O(1) gracias a instancing)
    cameraController.update(delta);
    dayNight.update(elapsed);
    rain.update(delta, camera);
    fogSystem.update(camera.position);
    lodManager.update(camera.position);

    renderer.render(scene, camera);
    engine.performanceMonitor.update();
}

// Inicialización asíncrona
async function init() {
    await terrain.build();
    await cityLoader.load('assets/city.glb');
    vegetation.spawn(4000);           // ~4000 árboles/rocas en 1 draw call
    streetlights.spawnAlongRoads(200); // Farolas instanciadas
    animate();
}

init();