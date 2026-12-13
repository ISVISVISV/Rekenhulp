/**
 * Controles op de regeldata (scripts/bouw-regels.ts): alleen officiële
 * domeinen, een sprong van meer dan 10% vraagt een notitie, en een overgenomen
 * getal staat letterlijk in het citaat (of 'afgeleid' legt uit hoe het is berekend).
 */
import { execFileSync } from "node:child_process";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { expect, it } from "vitest";

const wortel = new URL("../../../", import.meta.url).pathname;

it("weigert bronnen van niet-officiële domeinen, onverklaarde sprongen en getallen die niet in het citaat staan", () => {
  let uitvoer = "";
  try {
    execFileSync("npx", ["tsx", "scripts/bouw-regels.ts"], {
      cwd: wortel,
      env: { ...process.env, REGELS_MAP: join(wortel, "packages/rekenkern/test/fixtures/regels-fout"), REGELS_UITVOER: join(mkdtempSync(join(tmpdir(), "lw-")), "r.json") },
      stdio: "pipe",
    });
  } catch (e: any) {
    uitvoer = String(e.stderr);
  }
  expect(uitvoer).toContain("www.rekensite.example is geen officieel domein");
  expect(uitvoer).toMatch(/test.bedrag: \S*b.yaml wijkt 20% af van \S*a.yaml/);
  expect(uitvoer).toContain("test.tikfout: 1.484,05 staat niet letterlijk in het citaat");
  expect(uitvoer).toContain("test.deel_van_groter_getal: 8,05 staat niet letterlijk in het citaat");
  expect(uitvoer).not.toContain("test.goed");
  expect(uitvoer).not.toContain("test.afgeleid");
});
