class SideBar extends HTMLElement {
    isOpen = false;
    buttonPosition = null;

    constructor() {
        super();
    }

    connectedCallback() {
        if (this.getAttribute("kant") == "left") {
            this.buttonPosition = "left";
        } else if (this.getAttribute("kant") == "right") {
            this.buttonPosition = "right";
        }

        let kantClass = "left-4";
        let paneelKantClass = "left-0 border-r";
        let pijlStartClass = "";
        if (this.buttonPosition === "right") {
            kantClass = "right-4";
            paneelKantClass = "right-0 border-l";
            pijlStartClass = "rotate-180";
        }

        const inhoud = this.innerHTML;

        this.innerHTML = `<button type="button" data-side-bar-button
        class="fixed top-4 ${kantClass} z-[60] w-9 h-9 flex items-center justify-center bg-black text-white border border-white/30 rounded cursor-pointer hover:bg-neutral-800">
    <svg data-arrow xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5"
         stroke="currentColor" class="h-4 w-4 ${pijlStartClass}">
        <path stroke-linecap="round" stroke-linejoin="round" d="m8.25 4.5 7.5 7.5-7.5 7.5"/>
    </svg>
</button>

<div data-panel class="hidden fixed top-0 bottom-0 ${paneelKantClass} z-[55] w-1/3 bg-black text-white border-white/20 overflow-y-auto p-4 pt-16">
    ${inhoud}
</div>
`;

        const button = this.querySelector("[data-side-bar-button]");
        const panel = this.querySelector("[data-panel]");
        const arrow = this.querySelector("[data-arrow]");

        //checks if button has been clicked if so it opens the panel or hide the panel
        button.addEventListener("click", () => {
            this.isOpen = !this.isOpen;
            panel.classList.toggle("hidden");
            arrow.classList.toggle("rotate-180");
        });
    }
}

customElements.define("side-bar", SideBar);

