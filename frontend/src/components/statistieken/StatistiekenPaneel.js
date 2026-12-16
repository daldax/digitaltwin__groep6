// webcompentent documentation used: https://developer.mozilla.org/en-US/docs/Web/API/Web_components/Using_custom_elements
// https://javascript.info/custom-elements
class StatistiekenPaneel extends HTMLElement {
    isOpen = false;
    constructor() {
        super();
    }

    // connectedCallback(): Called each time the element is added to the document.
    // The specification recommends that, as far as possible, developers should
    // implement custom element setup in this callback rather than the constructor.
    // this is the explanation of connectedCallback() from the documenation mentioned earlier
    connectedCallback() {
        console.log("Er is een StatistiekenPaneel aangemaakt! :)");

        this.innerHTML = `
        <button
            id="statistieken_knop"
            class="fixed top-4 left-4 z-50 bg-[#303336] text-[#edffff] border border-[#444] px-3 py-1.5 rounded text-sm font-medium shadow cursor-pointer hover:bg-[#48b] hover:border-[#aef]"
        >
            Statistieken
        </button>
        
        // https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/aside
        <aside
            id="statistieken_paneel"
            class="hidden fixed top-16 left-4 z-40 w-[400px] h-[600px] overflow-y-auto bg-[#303336] text-[#edffff] border border-[#444] p-4 rounded shadow-lg"
        >
            <p>hier komen de statistieken</p>
        </aside>
    `;

        const statistieken_knop = document.getElementById("statistieken_knop");
        const statistieken_paneel = document.getElementById("statistieken_paneel");

        // https://developer.mozilla.org/en-US/docs/Web/API/EventTarget/addEventListener
        statistieken_knop.addEventListener("click", () => {
            this.isOpen = !this.isOpen;

            if (this.isOpen == true) {
                statistieken_paneel.classList.remove("hidden"); // adds hidden to the css class
            } else {
                statistieken_paneel.classList.add("hidden"); // this does the exact opssite as box.classList.remove :)
            }
        });
    }

}
customElements.define("statistieken-paneel", StatistiekenPaneel);
