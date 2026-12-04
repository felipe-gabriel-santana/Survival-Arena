import { Engine, Scene, ArcRotateCamera, Vector3, Color3, Color4, MeshBuilder, TransformNode, StandardMaterial, HemisphericLight, DirectionalLight, PointLight, ShadowGenerator } from "@babylonjs/core";
import "@babylonjs/core/Materials/Textures/Loaders/envTextureLoader";
import { CubeTexture } from "@babylonjs/core/Materials/Textures/cubeTexture";
import { PlayerModel } from "../entities/playerModel";
import { EnemyModel } from "../entities/enemyModel";
import { ENEMIES } from "../entities/enemy";
import { getBossStats } from "../entities/boss";
import { ModelParts } from "../entities/modelParts";
import { WEAPON_BUILDERS, weaponMaterials } from "../entities/weaponModel";
import type { Exhibit } from "./catalog";

export function createStudio(canvas: HTMLCanvasElement, exhibit: Exhibit, light: string) {
    const engine = new Engine(canvas, true, { adaptToDeviceRatio: true });
    engine.setHardwareScalingLevel(1 / Math.min(window.devicePixelRatio || 1, 2));
    const scene = new Scene(engine);
    scene.clearColor = new Color4(0.035, 0.045, 0.06, 1);
    scene.environmentTexture = CubeTexture.CreateFromPrefilteredData("/scene/assets/country.env", scene);
    scene.environmentIntensity = 0.45;
    const camera = new ArcRotateCamera("studio-camera", Math.PI / 3, 1.15, 420, new Vector3(0, 65, 0), scene);
    camera.minZ = 0.1;
    camera.lowerRadiusLimit = 100;
    camera.upperRadiusLimit = 900;
    camera.lowerBetaLimit = 0.1;
    camera.upperBetaLimit = Math.PI / 2;
    camera.wheelPrecision = 5;
    camera.panningSensibility = 0;
    camera.attachControl(canvas, true);
    camera.inputs.removeByType("ArcRotateCameraKeyboardMoveInput");
    const fill = new HemisphericLight("fill", new Vector3(0, 1, 0), scene);
    fill.intensity = 0.65;
    const key = new DirectionalLight("softbox", new Vector3(-1, -2, -1), scene);
    key.position.set(180, 300, 220);
    key.intensity = light === "soft" ? 2.3 : 1.5;
    key.diffuse = Color3.FromHexString(light === "warm" ? "#FFD6A5" : "#ECF4FF");
    const rim = new PointLight("rim", new Vector3(-180, 160, -140), scene);
    rim.diffuse = Color3.FromHexString(light === "neon" ? "#B58AFF" : "#86DCEB");
    rim.intensity = light === "neon" ? 2.5 : 1.2;
    const shadows = new ShadowGenerator(1024, key);
    shadows.useBlurExponentialShadowMap = true;
    shadows.blurKernel = 24;
    shadows.darkness = 0.35;

    const material = (name: string, hex: string) => {
        const mat = new StandardMaterial(name, scene);
        mat.diffuseColor = Color3.FromHexString(hex);
        mat.specularColor.setAll(0.15);
        return mat;
    };
    const floor = MeshBuilder.CreateGround("studio-floor", { width: 3000, height: 3000 }, scene);
    floor.position.y = -14;
    floor.material = material("floor", "#141D29");
    floor.receiveShadows = true;
    const pedestal = MeshBuilder.CreateCylinder("pedestal", { diameter: 230, height: 12, tessellation: 96 }, scene);
    pedestal.position.y = -6;
    pedestal.material = material("pedestal", "#293B4C");
    pedestal.receiveShadows = true;
    const ring = MeshBuilder.CreateTorus("light-ring", { diameter: 228, thickness: 1.2, tessellation: 96 }, scene);
    ring.position.y = -1;
    const ringMat = material("ring", "#85ECDF");
    ringMat.emissiveColor = Color3.FromHexString("#85ECDF");
    ring.material = ringMat;
    const turntable = new TransformNode("turntable", scene);
    const sourceSize = exhibit.kind
        ? (exhibit.category === "Bosses" ? getBossStats(10).size : ENEMIES[exhibit.kind].size)
        : 100;
    const holder = MeshBuilder.CreateBox("model-holder", { size: sourceSize }, scene);
    holder.parent = turntable;
    let animate: (dt: number, elapsed: number) => void;
    let cleanup: () => void = () => {};
    if (exhibit.weapon) {
        holder.isVisible = false;
        const parts = new ModelParts(scene, "exhibition-weapon");
        const body = parts.pivot("body", holder);
        const built = WEAPON_BUILDERS[exhibit.weapon](parts, body, weaponMaterials(scene, exhibit.weapon));
        body.position.z = -built.length / 2;
        parts.mergeAllPivots();
        animate = (dt, elapsed) => built.animate({ deltaSeconds: dt, elapsed, kick: 0, fired: false });
    } else if (exhibit.kind) {
        const model = new EnemyModel(holder, exhibit.kind);
        animate = (dt) => model.update(dt, dt * 30 * sourceSize / 100, null, false);
        cleanup = () => model.dispose();
    } else {
        const model = new PlayerModel(holder);
        animate = (dt) => model.update(dt, dt * 30);
        cleanup = () => model.dispose();
    }
    // Enquadra a geometria real, incluindo acessórios que ultrapassam a caixa base.
    animate(0, 0);
    const visibleParts = holder.getChildMeshes().filter(mesh => mesh.isVisible && mesh.getTotalVertices() > 0);
    for (const mesh of visibleParts) mesh.computeWorldMatrix(true);
    const bounds = holder.getHierarchyBoundingVectors(true, mesh => visibleParts.includes(mesh));
    const height = bounds.max.y - bounds.min.y;
    const size = bounds.max.subtract(bounds.min);
    const scale = 145 / Math.max(size.x, size.y, size.z, 1);
    holder.scaling.setAll(scale);
    holder.position.set(-(bounds.max.x + bounds.min.x) / 2 * scale, -bounds.min.y * scale, -(bounds.max.z + bounds.min.z) / 2 * scale);
    for (const part of visibleParts) shadows.addShadowCaster(part, false);
    let elapsed = 0;
    let animated = true;
    let automatic = false;
    const keys = new Set<string>();
    const clearKeys = () => keys.clear();
    const reset = () => { turntable.rotation.setAll(0); camera.alpha = Math.PI / 3; camera.beta = 1.15; camera.radius = 420; };
    const onKey = (event: KeyboardEvent) => {
        if ((event.target as HTMLElement)?.matches("input, select, textarea")) return;
        if (["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"].includes(event.key)) { event.preventDefault(); keys.add(event.key); }
        if (event.key.toLowerCase() === "r") reset();
    };
    const onUp = (event: KeyboardEvent) => keys.delete(event.key);
    window.addEventListener("keydown", onKey);
    window.addEventListener("keyup", onUp);
    window.addEventListener("blur", clearKeys);
    const resize = new ResizeObserver(() => engine.resize());
    resize.observe(canvas);
    engine.runRenderLoop(() => {
        const dt = Math.min(engine.getDeltaTime() / 1000, 0.05);
        if (automatic) turntable.rotation.y += dt * 0.35;
        turntable.rotation.y += ((keys.has("ArrowRight") ? 1 : 0) - (keys.has("ArrowLeft") ? 1 : 0)) * dt * 1.5;
        turntable.rotation.x = Math.max(-1, Math.min(1, turntable.rotation.x + ((keys.has("ArrowUp") ? 1 : 0) - (keys.has("ArrowDown") ? 1 : 0)) * dt));
        if (animated) { elapsed += dt; animate(dt, elapsed); }
        scene.render();
    });
    return {
        sourceSize, height,
        rotate: (axis: "x" | "y", direction: number) => { turntable.rotation[axis] = axis === "x" ? Math.max(-1, Math.min(1, turntable.rotation.x + direction * 0.2)) : turntable.rotation.y + direction * Math.PI / 8; },
        zoom: (factor: number) => { camera.radius = Math.max(100, Math.min(900, camera.radius * factor)); },
        reset,
        setAnimated: (value: boolean) => { animated = value; },
        setAutomatic: (value: boolean) => { automatic = value; },
        dispose: () => { resize.disconnect(); window.removeEventListener("keydown", onKey); window.removeEventListener("keyup", onUp); window.removeEventListener("blur", clearKeys); engine.stopRenderLoop(); cleanup(); scene.dispose(); engine.dispose(); },
    };
}
