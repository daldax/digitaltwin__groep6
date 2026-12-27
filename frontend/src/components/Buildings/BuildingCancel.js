// this file is for cancelling a build mid build.
import "/src/components/Buildings/Styling/BuildingOverlayStyle.css";

// webcompentent documentation used: https://developer.mozilla.org/en-US/docs/Web/API/Web_components/Using_custom_elements
// https://javascript.info/custom-elements
class BuildingCancel extends HTMLElement {
    isOpen = false;

    constructor() {
        super();
    }

    // connectedCallback(): Called each time the element is added to the document.
    // The specification recommends that, as far as possible, developers should
    // implement custom element setup in this callback rather than the constructor.
    // this is the explanation of connectedCallback() from the documenation mentioned earlier
    connectedCallback() {

        // Prevent rendering multiple times
        if (this.initialized) return;
        this.initialized = true;

        this.innerHTML = `
            <div class="cancel_overlay">
                <button id="cancel_button" class="cancel_button" type="button">
                    annuleer gebouw
                </button> 
            </div>    
        `;

        const cancel_button = this.querySelector("#cancel_button");

        // Handle the cancel
        cancel_button.addEventListener("click", (event) => {

            // Dispatch an event so the parent application
            // can react to the cancel
            this.dispatchEvent(new CustomEvent("building-cancelled", {
                bubbles: true
            }));
        });
    }
}
customElements.define("cancel-button", BuildingCancel);
