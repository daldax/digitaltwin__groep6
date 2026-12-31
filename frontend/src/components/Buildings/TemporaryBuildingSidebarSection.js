// webcompentent documentation used: https://developer.mozilla.org/en-US/docs/Web/API/Web_components/Using_custom_elements
// https://javascript.info/custom-elements

import "/src/components/Buildings/Styling/TemporaryBuildingSidebarSectionStyle.css";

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

            <div class="flex flex-row gap-4">
                <div data-buildings-inhoud class="flex flex-col gap-4 flex-1">
                    <building-panel></building-panel>
                    <cancel-button></cancel-button>
                    <building-details></building-details>
                </div>
                <div class="flex-1">
                    <polygon-overlay></polygon-overlay>
                </div>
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
