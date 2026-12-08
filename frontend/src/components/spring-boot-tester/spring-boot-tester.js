class SpringBootTester extends HTMLElement {
    connectedCallback() {
        this.render();
        this.abortController = new AbortController();
        this.checkConnection(this.abortController.signal);
    }

    disconnectedCallback() {
        this.abortController?.abort();
    }

    render() {
        this.innerHTML = `
            <div class="flex items-start gap-3">
                <span class="connection-indicator mt-1 h-3 w-3 shrink-0 animate-pulse rounded-full bg-amber-400" aria-hidden="true"></span>
                <div>
                    <p class="text-xs font-bold uppercase tracking-[0.2em] text-slate-300">Backend status</p>
                    <h1 class="connection-title mt-1 text-lg font-black">Spring connection: booting...</h1>
                    <p class="connection-message mt-2 text-sm text-slate-300">Spring is stretching its little backend legs...</p>
                </div>
            </div>
        `;

        this.connectionTitle = this.querySelector(".connection-title");
        this.connectionMessage = this.querySelector(".connection-message");
        this.connectionIndicator = this.querySelector(".connection-indicator");
    }

    async checkConnection(signal) {
        try {
            const response = await fetch("/api/customer/add", { method: "POST", signal });
            const responseText = await response.text();
            console.log(responseText);

            if (!response.ok) {
                throw new Error(`Spring responded with HTTP ${response.status}`);
            }

            if (!this.isConnected) return;

            this.connectionTitle.textContent = "Spring connection: SUCCESS ✨";
            this.connectionMessage.textContent = "The backend cooked. Zero poopy stinky vibes detected.";
            this.connectionIndicator.className = "mt-1 h-3 w-3 shrink-0 rounded-full bg-emerald-400";
        } catch (error) {
            if (error.name === "AbortError" || !this.isConnected) return;

            console.error(error);
            this.connectionTitle.textContent = "Spring connection: FAILED 💀";
            this.connectionMessage.textContent = "The backend got caught lacking. Check the Spring service—it's giving stinky.";
            this.connectionIndicator.className = "mt-1 h-3 w-3 shrink-0 rounded-full bg-rose-400";
        }
    }
}

if (!customElements.get("app-spring-boot-tester")) {
    customElements.define("app-spring-boot-tester", SpringBootTester);
}