/**
 * Het rode vlak boven aan de tools, in dezelfde stijl als de startpagina.
 * Laag: alleen een balk met de naam en de knop voor licht en donker. Dat is voor de vragen, zodat er weinig afleiding is.
 * Groot: ook een kop, een korte tekst en de lijntekening van Leiden. Dat is voor de eerste pagina en de uitkomst.
 * De molen draait en het water golft, net als op de startpagina (stijl.css). Niet bij "minder beweging".
 */
import type { ReactNode } from "react";
import { SKYLINE } from "./skyline.ts";
import { ThemaKnop } from "./thema.tsx";

/**
 * Het teken van de rekenhulpen: twee gekruiste sleutels, zoals in het wapen van Leiden. De rechter sleutel gaat na het
 * kruispunt over in een stijgende lijn. Eigen tekening; hetzelfde als het icoon in het tabblad (index.html).
 */
function Sleutels() {
  return (
    <svg viewBox="8 12 48 44" width="26" height="24" fill="none" stroke="currentColor" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
      <circle cx="46" cy="46" r="7" />
      <path d="M41 41L15 15M15 15l-4 4M21 21l-4 4" />
      <circle cx="18" cy="46" r="7" />
      <path d="M23 41L37 27l4 5 11-12M44 20h9v9" />
    </svg>
  );
}

/** `start`: de link naar de startpagina. Een los HTML-bestand (offline) heeft geen map erboven: dan het volledige adres. */
export function Kopvlak({ tool, groot = false, breed = false, start = "../", children }: { tool: string; groot?: boolean; breed?: boolean; start?: string; children?: ReactNode }) {
  return (
    <header className={`kopvlak${groot ? " groot" : ""}${breed ? " breed" : ""}`}>
      <div className="kopvlak-binnen">
        <div className="kopvlak-rij">
          <a className="kopvlak-merk" href={start}>
            <Sleutels />
            Rekenhulp voor Leidenaren
          </a>
          <span className="kopvlak-naam">{tool}</span>
          <ThemaKnop />
        </div>
        {groot && children}
      </div>
      {groot && <div className="kopvlak-stad" aria-hidden="true" dangerouslySetInnerHTML={{ __html: SKYLINE }} />}
    </header>
  );
}
