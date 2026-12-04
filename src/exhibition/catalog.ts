import { ENEMIES } from "../entities/enemy";
import { WEAPONS } from "../entities/guns";
import type { EnemyKind } from "../entities/enemyModel";

export type Exhibit = {
    id: string;
    category: "Personagem" | "Mobs" | "Bosses" | "Armas";
    label: string;
    description: string;
    kind?: EnemyKind;
    weapon?: string;
};
const names: Record<EnemyKind, string> = { slime: "Slime", orc: "Orc", goblin: "Goblin" };
export const EXHIBITS: Exhibit[] = [
    { id: "robot", category: "Personagem", label: "Robô", description: "Armadura laranja, reator ciano e blaster integrado. Modelo original do jogador." },
    ...Object.keys(ENEMIES).map(key => ({ id: key, category: "Mobs" as const, kind: key as EnemyKind, label: names[key as EnemyKind], description: "Modelo do jogo com suas articulações e materiais originais." })),
    ...Object.keys(ENEMIES).map(key => ({ id: `boss-${key}`, category: "Bosses" as const, kind: key as EnemyKind, label: `Boss · ${names[key as EnemyKind]}`, description: "O boss do jogo usa uma das três skins de mob em tamanho ampliado. Exibido aqui na escala do primeiro encontro, no nível 10." })),
    ...Object.values(WEAPONS).map(weapon => ({ id: `weapon-${weapon.id}`, category: "Armas" as const, weapon: weapon.id, label: weapon.label, description: "Modelo da arma utilizado no jogo. A animação demonstra suas partes móveis, sem disparar projéteis." })),
];
