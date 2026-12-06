/* Hand-off for the "dot grows into its card" navigation. The map (or a Recently row) parks a stand-in element
   named `work-morph` and the id of the card it should become; the list page, while React commits it inside the
   view transition, gives that card the same name. The browser then animates one into the other. */
export const morph: { target: string | null; ghost: HTMLElement | null } = { target: null, ghost: null }
