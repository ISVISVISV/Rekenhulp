/** De knop om de uitkomst af te drukken of als pdf op te slaan. Zelfde knop in beide tools. */
export function Printknop() {
  return (
    <button type="button" className="tweedeknop printknop" onClick={() => window.print()}>
      <svg className="icoon" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
        <path d="M6 9V3h12v6" />
        <rect x="3" y="9" width="18" height="8" rx="2" />
        <path d="M6 14h12v7H6z" />
      </svg>{" "}
      Afdrukken of opslaan als pdf
    </button>
  );
}
