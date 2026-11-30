declare module "*.png" {
  const adres: string;
  export default adres;
}

/** Waar in de bouw (vite.config.ts): het losse bestand heeft geen startpagina erboven. */
declare const __LOS__: boolean;
