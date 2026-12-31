// webcompentent documentation used: https://developer.mozilla.org/en-US/docs/Web/API/Web_components/Using_custom_elements
// https://javascript.info/custom-elements
class TemporaryBuildingSidebarSection extends HTMLElement {
    constructor() {
        super();
    }

    // connectedCallback(): Called each time the element is added to the document.
    // The specification recommends that, as far as possible, developers should
    // implement custom element setup in this callback rather than the constructor.
    // this is the explanation of connectedCallback() from the documenation mentioned earlier
    connectedCallback() {
        this.innerHTML = `
<br>
        <div class="space-y-4">
            <h2 class="text-2xl font-bold">
                <button data-buildings-button class="cursor-pointer" type="button">Buildings</button>
            </h2>

            <div data-buildings-inhoud class="space-y-4">
                <section>
                    <h3 class="text-lg font-semibold mb-2">Voorbeeld</h3>
                    <div>

                    </div>
                </section>
            </div>
        </div>
        `;

        const knop = this.querySelector("[data-buildings-button]");
        const inhoud = this.querySelector("[data-buildings-inhoud]");

        // https://developer.mozilla.org/en-US/docs/Web/API/EventTarget/addEventListener
        knop.addEventListener("click", () => {
            inhoud.classList.toggle("hidden");
        });
    }
}

customElements.define("temporary-building-sidebar-section", TemporaryBuildingSidebarSection);
