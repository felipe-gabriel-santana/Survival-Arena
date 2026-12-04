require("./register-typescript.cjs");
const { test, afterEach } = require("node:test");
const assert = require("node:assert/strict");
const Module = require("node:module");

// Mesmo adaptador de boss.test.cjs: o pacote do Editor depende do "babylonjs" legado.
const load = Module._load;
Module._load = function (name, ...args) {
    if (name === "babylonjs-editor-tools") return { applyScriptOnObject() { throw new Error("não usado"); } };
    return load.call(this, name, ...args);
};

const { NullEngine, Scene, MeshBuilder, Vector3 } = require("@babylonjs/core");
const { getBossStats } = require("../src/entities/boss.ts");
const { GameState } = require("../src/gameState.ts");
const EnemySpawner = require("../src/scripts/EnemySpawner.ts").default;
const Player = require("../src/scripts/moving.ts").default;
const { Projectile } = require("../src/scripts/projectile.ts");
const { dropTrailSegment } = require("../src/scripts/plasmaTrail.ts");
Module._load = load;

const engines = [];
function makeScene(deltaMs) {
    const engine = new NullEngine();
    engine.getDeltaTime = () => deltaMs;
    engines.push(engine);
    return new Scene(engine);
}

afterEach(() => {
    for (const engine of engines.splice(0)) engine.dispose();
    EnemySpawner.enemies.length = 0;
    GameState.isPaused = false;
    GameState.isGameOver = false;
});

test("inimigo descartado não deixa observer de onUpdate rodando na cena", async () => {
    const scene = makeScene(16);
    const spawner = new EnemySpawner(MeshBuilder.CreateGround("spawner", {}, scene));
    spawner.onStart();
    const observers = () => scene.onBeforeRenderObservable.observers.length;
    const before = observers();

    // Boss não cria a barra de vida em GUI (que precisa de canvas real).
    const stats = getBossStats(10);
    const boss = { level: 10, kind: "slime", hp: stats.hp, maxHp: stats.maxHp };
    const mesh = spawner.createEnemy("slime", stats, { x: 800, z: 800 }, boss);
    assert.equal(observers(), before + 2); // onStart + onUpdate
    scene.onBeforeRenderObservable.notifyObservers(scene);

    mesh.dispose();
    // O Babylon adia a remoção de observers para o próximo tick.
    await new Promise((resolve) => setTimeout(resolve, 20));
    assert.equal(observers(), before);
    assert.equal(EnemySpawner.enemies.length, 0);
});

test("rastro do plasma causa dano e expira mesmo sem projéteis em voo", () => {
    GameState.isPaused = false;
    const scene = makeScene(100);
    const enemy = MeshBuilder.CreateBox("Enemy", { size: 60 }, scene);
    enemy.position.set(0, 0, 0);
    let damage = 0;
    enemy.metadata = { initialStats: { size: 60 }, enemyIAComponent: { takedmg(amount) { damage += amount; } } };

    dropTrailSegment(scene, 0, 0, 5, 2, 50);
    const segments = () => scene.meshes.filter((m) => m.name === "plasma-trail-segment" && !m.isDisposed()).length;
    assert.equal(segments(), 1);

    // 0,1 s por quadro; antes o rastro só avançava se houvesse algum projétil na lista.
    for (let i = 0; i < 11; i++) Projectile.updateAll([], [enemy], scene);
    assert.equal(damage, 5);
    for (let i = 0; i < 10; i++) Projectile.updateAll([], [enemy], scene);
    assert.equal(segments(), 0);
});

test("delta grande não teleporta o projétil através de inimigos", () => {
    const scene = makeScene(5000); // ex.: voltando de outra aba
    const enemy = MeshBuilder.CreateBox("Enemy", { size: 60 }, scene);
    enemy.position.set(0, 0, 200);
    let hits = 0;
    enemy.metadata = { initialStats: { size: 60 }, enemyIAComponent: { takedmg() { hits++; } } };
    const mesh = MeshBuilder.CreateSphere("p", { diameter: 10 }, scene);
    const projectile = new Projectile(mesh, new Vector3(0, 0, 1), 1, 5, "t");

    let alive = [projectile];
    for (let i = 0; i < 20 && alive.length; i++) alive = Projectile.updateAll(alive, [enemy], scene);
    assert.equal(hits, 1);
});

test("cadência das armas não depende do FPS nem perde a sobra do quadro", () => {
    for (const frameMs of [16, 40]) {
        const scene = makeScene(frameMs);
        const playerMesh = MeshBuilder.CreateBox("Player", { size: 100 }, scene);
        const player = new Player(playerMesh);
        player.statsP.weapons = ["fast_gun"]; // 1000 / 2 / 3 = 166,7 ms
        const target = MeshBuilder.CreateBox("Enemy", { size: 60 }, scene);
        target.position.set(1500, 0, 0);
        target.metadata = { initialStats: { size: 60 } };
        EnemySpawner.enemies.push(target);
        GameState.isPaused = false;

        let shots = 0;
        const original = Projectile.createSpread;
        Projectile.createSpread = (...args) => { shots++; return original.apply(Projectile, args); };
        try {
            const frames = Math.round(3000 / frameMs);
            for (let i = 0; i < frames; i++) player.onUpdate();
        } finally {
            Projectile.createSpread = original;
        }
        // 3 s a 6 tiros/s. Antes, a 25 FPS, saíam só 15 (o timer era zerado a cada tiro).
        assert.ok(shots >= 17 && shots <= 19, `${frameMs} ms/quadro: ${shots} tiros`);
        EnemySpawner.enemies.length = 0;
    }
});
