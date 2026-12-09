import { Footer } from "@/components/rutamercado/Footer";
import { Header } from "@/components/rutamercado/Header";
import { HeroNuestraData } from "./HeroNuestraData";
import { NuestraDataNav } from "./NuestraDataNav";
import { SeccionAudiencia } from "./SeccionAudiencia";
import { SeccionCorreo } from "./SeccionCorreo";
import { SeccionRedes } from "./SeccionRedes";
import { ProximamenteNuestraData } from "./ProximamenteNuestraData";
import { SeccionesNuestraData } from "./SeccionesNuestraData";
import "./nuestradata.css";

export function NuestraDataPage() {
  return (
    <div className="nd-page min-h-screen">
      <Header />
      <NuestraDataNav />
      <main>
        <HeroNuestraData />
        <SeccionRedes />
        <SeccionAudiencia />
        <SeccionesNuestraData />
        <ProximamenteNuestraData />
        <SeccionCorreo />
      </main>
      <Footer />
    </div>
  );
}
