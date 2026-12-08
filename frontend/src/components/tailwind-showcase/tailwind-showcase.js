class TailwindShowcase extends HTMLElement {
    connectedCallback() {
        this.acknowledgements = 0;
        this.render();
        this.addEventListener("click", this.handleClick);
    }

    disconnectedCallback() {
        this.removeEventListener("click", this.handleClick);
    }

    render() {
        this.innerHTML = `
            <section class="relative overflow-hidden rounded-3xl border border-fuchsia-300/30 bg-slate-950/95 p-7 text-white shadow-2xl shadow-fuchsia-950/50 backdrop-blur-xl sm:p-10">
                <div class="pointer-events-none absolute -right-12 -top-16 h-48 w-48 rounded-full bg-fuchsia-500/20 blur-3xl" aria-hidden="true"></div>
                <div class="pointer-events-none absolute -bottom-16 -left-12 h-48 w-48 rounded-full bg-cyan-400/20 blur-3xl" aria-hidden="true"></div>

                <div class="relative">
                    <div class="flex flex-wrap items-center justify-between gap-3">
                        <span class="inline-flex items-center gap-2 rounded-full border border-cyan-300/30 bg-cyan-300/10 px-3 py-1 text-[0.65rem] font-black uppercase tracking-[0.22em] text-cyan-200">
                            <span class="h-2 w-2 animate-pulse rounded-full bg-cyan-300" aria-hidden="true"></span>
                            Tailwind test lab
                        </span>
                        <span class="animate-bounce text-xl" aria-label="crown">👑</span>
                    </div>

                    <h2 class="mt-4 bg-gradient-to-r from-yellow-200 via-fuchsia-300 to-cyan-300 bg-clip-text text-3xl font-black uppercase leading-none tracking-tight text-transparent sm:text-5xl">
                        bejamin<br class="sm:hidden"> nethenyahoo
                    </h2>
                    <p class="mt-3 max-w-xl text-sm leading-relaxed text-slate-300 sm:text-base">
                        He promised me this <span class="font-black text-yellow-200">3,000 years ago</span>. The scroll has arrived. The ball knowledge? Historically elite.
                    </p>

                    <div class="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-3">
                        <div class="rounded-2xl border border-yellow-200/20 bg-yellow-200/10 p-4 transition hover:-translate-y-1 hover:bg-yellow-200/15">
                            <p class="text-[0.65rem] font-bold uppercase tracking-[0.18em] text-yellow-100/70">Prophecy ETA</p>
                            <p class="mt-1 text-xl font-black text-yellow-100">3,000 years</p>
                        </div>
                        <div class="rounded-2xl border border-fuchsia-200/20 bg-fuchsia-200/10 p-4 transition hover:-translate-y-1 hover:bg-fuchsia-200/15">
                            <p class="text-[0.65rem] font-bold uppercase tracking-[0.18em] text-fuchsia-100/70">Ball knowledge</p>
                            <p class="mt-1 text-xl font-black text-fuchsia-100">ELITE 🧠</p>
                        </div>
                        <div class="rounded-2xl border border-cyan-200/20 bg-cyan-200/10 p-4 transition hover:-translate-y-1 hover:bg-cyan-200/15">
                            <p class="text-[0.65rem] font-bold uppercase tracking-[0.18em] text-cyan-100/70">Vibe check</p>
                            <p class="mt-1 text-xl font-black text-cyan-100">ABSOLUTE CINEMA</p>
                        </div>
                    </div>

                    <div class="mt-5 flex flex-col gap-4 border-t border-white/10 pt-4 sm:flex-row sm:items-center sm:justify-between">
                        <button data-action="prophecy" class="group inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-fuchsia-500 to-cyan-500 px-5 py-3 text-sm font-black text-white shadow-lg shadow-fuchsia-950/40 transition hover:scale-[1.03] hover:from-fuchsia-400 hover:to-cyan-400 focus:outline-none focus:ring-4 focus:ring-cyan-200/50 active:scale-95">
                            <span>Consult the ancient scroll</span>
                            <span class="transition group-hover:rotate-12" aria-hidden="true">✨</span>
                        </button>
                        <p class="text-xs leading-relaxed text-slate-400" aria-live="polite">
                            <span data-count class="font-black text-white">0</span> scroll consultations<br>
                            <span data-reaction>Still waiting since the Bronze Age. No cap.</span>
                        </p>
                    </div>

                    <div class="mt-4 flex flex-wrap gap-2" aria-label="Tailwind utilities being tested">
                        <span class="rounded-full bg-white/10 px-2.5 py-1 text-[0.65rem] font-bold text-white/80">gradient text</span>
                        <span class="rounded-full bg-white/10 px-2.5 py-1 text-[0.65rem] font-bold text-white/80">responsive grid</span>
                        <span class="rounded-full bg-white/10 px-2.5 py-1 text-[0.65rem] font-bold text-white/80">hover + focus</span>
                        <span class="rounded-full bg-white/10 px-2.5 py-1 text-[0.65rem] font-bold text-white/80">animation</span>
                    </div>
                </div>
            </section>
        `;

        this.consultationCount = this.querySelector("[data-count]");
        this.reaction = this.querySelector("[data-reaction]");
    }

    handleClick(event) {
        if (!event.target.closest('[data-action="prophecy"]')) return;

        this.acknowledgements += 1;
        this.consultationCount.textContent = this.acknowledgements;
        this.reaction.textContent = this.acknowledgements === 1
            ? "The prophecy acknowledges your presence. We are so back."
            : "The lore deepens. Historians are currently crashing out.";
    }
}

if (!customElements.get("app-tailwind-showcase")) {
    customElements.define("app-tailwind-showcase", TailwindShowcase);
}