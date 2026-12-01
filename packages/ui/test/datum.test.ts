import { describe, expect, it } from "vitest";
import { datumFout } from "../src/invoer.ts";

const NU = "2026-12-01";

describe("datumFout: de melding zegt wat er mis is", () => {
  it("leeg", () => expect(datumFout(" ", NU)).toBe("Vul dit in."));
  it("geen dag-maand-jaar", () => {
    expect(datumFout("13 maart", NU)).toBe("Vul dag, maand en jaar in. Bijvoorbeeld 14-03-1990.");
    expect(datumFout("13 maart", NU, true)).toBe("Vul dag, maand en jaar in. Bijvoorbeeld 14-03-2018.");
  });
  it("een datum die niet bestaat", () => {
    for (const d of ["13-13-1300", "13-13-1990", "31-02-1990", "00-05-1990"]) expect(datumFout(d, NU)).toBe("Deze datum bestaat niet. Kijk of de dag en de maand kloppen.");
  });
  it("in de toekomst", () => expect(datumFout("01-01-2030", NU)).toBe("Deze datum ligt in de toekomst. Vul de geboortedatum in."));
  it("ouder dan 120 jaar: het jaar is fout, ook bij een kind", () => {
    expect(datumFout("13-12-1300", NU)).toBe("Kijk of het jaar klopt.");
    expect(datumFout("13-12-1300", NU, true)).toBe("Kijk of het jaar klopt.");
    expect(datumFout("01-12-1906", NU)).toBeUndefined();
  });
  it("een jaar met een nul vooraan (tikfout): het jaar is fout", () => {
    for (const d of ["14-03-0050", "14-03-0199", "14-03-0999", "29-02-0004"]) expect(datumFout(d, NU)).toBe("Kijk of het jaar klopt.");
  });
  it("een goede datum", () => expect(datumFout("14-03-1990", NU)).toBeUndefined());
});
