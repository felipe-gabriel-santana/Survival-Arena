"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { EXHIBITS } from "../../exhibition/catalog";
import type { createStudio } from "../../exhibition/studio";
import styles from "./studio.module.css";

type Studio = ReturnType<typeof createStudio>;
const categories = ["Personagem", "Mobs", "Bosses", "Armas"] as const;

export default function Exhibition() {
    const canvas = useRef<HTMLCanvasElement>(null);
    const studio = useRef<Studio | null>(null);
    const [selected, select] = useState("robot");
    const [lighting, setLighting] = useState("soft");
    const [animated, setAnimated] = useState(true);
    const [automatic, setAutomatic] = useState(false);
    const [status, setStatus] = useState("Preparando estúdio…");
    const [failed, setFailed] = useState(false);
    const options = useRef({ animated, automatic });
    options.current = { animated, automatic };
    const exhibit = EXHIBITS.find(item => item.id === selected)!;

    useEffect(() => {
        let cancelled = false;
        let current: Studio | undefined;
        setFailed(false);
        setStatus("Carregando modelo…");
        void import("../../exhibition/studio").then(({ createStudio }) => {
            if (cancelled || !canvas.current) return;
            current = createStudio(canvas.current, exhibit, lighting);
            studio.current = current;
            current.setAnimated(options.current.animated);
            current.setAutomatic(options.current.automatic);
            setStatus("Modelo pronto para explorar");
        }).catch(error => {
            console.error("Falha ao abrir a exposição", error);
            if (!cancelled) { setFailed(true); setStatus("Não foi possível abrir o estúdio 3D. Verifique se a aceleração gráfica está habilitada e recarregue a página."); }
        });
        return () => { cancelled = true; current?.dispose(); studio.current = null; };
        // A seleção e a luz recriam a cena; os toggles são atualizados separadamente.
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [selected, lighting]);
    useEffect(() => studio.current?.setAnimated(animated), [animated]);
    useEffect(() => studio.current?.setAutomatic(automatic), [automatic]);

    return <main className={styles.room}>
        <header className={styles.header}>
            <Link href="/" className={styles.brand}>SURVIVAL <span>ARENA</span></Link>
            <span className={styles.headerLabel}>SALA DE EXPOSIÇÃO</span>
            <Link href="/" className={styles.back}>Voltar ao jogo</Link>
        </header>
        <aside className={styles.catalog} aria-label="Catálogo de modelos">
            <p className={styles.eyebrow}>ACERVO DO JOGO</p>
            <h1>De perto,<br /> cada detalhe.</h1>
            <p className={styles.intro}>Escolha uma peça e explore sua forma, materiais e movimento.</p>
            {categories.map(category => <section key={category} className={styles.group}>
                <h2>{category}</h2>
                {EXHIBITS.filter(item => item.category === category).map(item => <button key={item.id} aria-pressed={selected === item.id} onClick={() => select(item.id)} className={`${styles.item} ${selected === item.id ? styles.active : ""}`}>
                    <span>{item.label}</span><span className={styles.itemType}>{item.category === "Bosses" ? "ELITE" : "3D"}</span>
                </button>)}
            </section>)}
        </aside>
        <section className={styles.stage} aria-label="Visualizador 3D">
            <div className={styles.stageTop}><span>ESTÚDIO / {exhibit.category.toUpperCase()}</span><span>MODELO INTERATIVO</span></div>
            <canvas ref={canvas} tabIndex={0} aria-label={`Modelo 3D: ${exhibit.label}. Use as setas para girar, arraste para orbitar e a roda do mouse para aproximar.`} />
            <div className={styles.caption} aria-live="polite"><span className={styles.eyebrow}>{exhibit.category}</span><h2>{exhibit.label}</h2><p>{exhibit.description}</p></div>
            <div className={styles.hint}>Arraste para orbitar · Scroll para zoom · Setas para girar · R para restaurar</div>
            {failed && <div className={styles.error} role="alert">{status}<button onClick={() => window.location.reload()}>Tentar novamente</button></div>}
        </section>
        <aside className={styles.controls} aria-label="Controles do estúdio">
            <p className={styles.eyebrow}>SEU PONTO DE VISTA</p>
            <h2>Explore a peça</h2>
            <p>Gire o objeto para observar cada lado.</p>
            <div className={styles.rotation}>
                <button aria-label="Inclinar para cima" onClick={() => studio.current?.rotate("x", 1)}>↑</button>
                <div><button aria-label="Girar para a esquerda" onClick={() => studio.current?.rotate("y", -1)}>←</button><span>GIRAR</span><button aria-label="Girar para a direita" onClick={() => studio.current?.rotate("y", 1)}>→</button></div>
                <button aria-label="Inclinar para baixo" onClick={() => studio.current?.rotate("x", -1)}>↓</button>
            </div>
            <div className={styles.zoom}><button aria-label="Afastar" onClick={() => studio.current?.zoom(1.15)}>−</button><span>Zoom</span><button aria-label="Aproximar" onClick={() => studio.current?.zoom(0.85)}>+</button></div>
            <button className={styles.reset} onClick={() => studio.current?.reset()}>Restaurar enquadramento</button>
            <label className={styles.toggle}><span>Giro automático</span><input type="checkbox" checked={automatic} onChange={event => setAutomatic(event.target.checked)} /></label>
            <label className={styles.toggle}><span>Animação do modelo</span><input type="checkbox" checked={animated} onChange={event => setAnimated(event.target.checked)} /></label>
            <label className={styles.lightLabel} htmlFor="studio-light">Iluminação</label>
            <select id="studio-light" value={lighting} onChange={event => setLighting(event.target.value)}><option value="soft">Estúdio suave</option><option value="warm">Luz quente</option><option value="neon">Neon violeta</option></select>
            <div className={styles.note}><strong>Modelos originais</strong><p>As mesmas geometrias e materiais usados na arena, em uma cena própria para observação.</p><small>Enquadramento ajustado por peça. Bosses usam as skins ampliadas dos mobs.</small></div>
            <p className={styles.status} role="status">{status}</p>
        </aside>
    </main>;
}
