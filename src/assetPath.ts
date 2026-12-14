// Monta o caminho de um asset público levando em conta o basePath do deploy.
// No GitHub Pages o site fica em /Survival-Arena/, então "/scene/" vira
// "/Survival-Arena/scene/". Em dev e no Electron o basePath é vazio.
const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

export function assetUrl(path: string): string {
    return `${BASE_PATH}${path}`;
}
