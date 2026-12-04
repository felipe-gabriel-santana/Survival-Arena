import type { Metadata } from "next";
import type { ReactNode } from "react";

export const metadata: Metadata = {
    title: "Sala de exposição | Survival Arena",
    description: "Explore os modelos 3D de personagens, mobs, bosses e armas do Survival Arena em um estúdio interativo.",
};

export default function ExhibitionLayout({ children }: { children: ReactNode }) {
    return children;
}
