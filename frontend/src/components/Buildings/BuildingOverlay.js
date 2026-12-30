import "/src/components/Buildings/Styling/BuildingOverlayStyle.css";

// webcompentent documentation used: https://developer.mozilla.org/en-US/docs/Web/API/Web_components/Using_custom_elements
// https://javascript.info/custom-elements
class BuildingOverlay extends HTMLElement {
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
            
            <div class="building-overlay">
                <button class="building-toggle" id="building_button"
                    aria-expanded="false" aria-controls="building_panel"
                    type="button">
                    <span>Building types</span>
                    <span class="arrow">▼</span>
                </button>

                <div class="building-panel" id="building_panel" hidden>
                    <div class="building-heading">
                        Select a building type
                    </div>

                    <button class="pickable" data-id="Vrijstaand huis">
                        Vrijstaand huis
                    </button>

                    <button class="pickable" data-id="Rijtjeswoning">
                        Rijtjeswoning
                    </button>

                    <button class="pickable" data-id="Appartement">
                        Appartement
                    </button>

                    <button class="pickable" data-id="Bedrijfsgebouw">
                        Bedrijfsgebouw
                    </button>

                    <button class="pickable" data-id="Park/groen">
                        Park/groen
                    </button>

                    <button class="pickable" data-id="Wegen">
                        Wegen
                    </button>

                    <button class="pickable" data-id="Parkeerplaatsen">
                        Parkeerplaatsen
                    </button>

                    <button class="pickable" data-id="Parkeerplaatsen overdekt">
                        Parkeerplaatsen overdekt
                    </button>
                </div>
            </div>
        `;

        const buildingButton = this.querySelector("#building_button");
        const buildingPanel = this.querySelector("#building_panel");

        // Toggle the panel
        buildingButton.addEventListener("click", () => {
            this.isOpen = !this.isOpen;

            buildingPanel.hidden = !this.isOpen;

            buildingButton.setAttribute(
                "aria-expanded",
                String(this.isOpen)
            );
        });

        // Handle building selection
        buildingPanel.addEventListener("click", (event) => {
            const button = event.target.closest(".pickable");

            if (!button) return;

            this.selectedBuilding = button.dataset.id;

            // Update active button styling
            buildingPanel.querySelectorAll(".pickable").forEach((item) => {
                item.classList.toggle("active", item === button);
            });

            // Dispatch an event so the parent application
            // can react to the selected building type
            this.dispatchEvent(new CustomEvent("building-selected", {
                detail: {
                    id: this.selectedBuilding
                },
                bubbles: true
            }));
        });
    }
}

customElements.define("building-panel", BuildingOverlay);
