// This is for the detail menu with the height setting (and maybe the cancel button in here or something? not sure, made a placeholder button anyway)

import "/src/components/Buildings/BuildingDetailsStyle.css";
import { PolygonManager } from "../../polygons/PolygonManager.js";

class BuildingDetails extends HTMLElement {

    isOpen = false;
    initialized = false;

    selectedBuildingType = null;
    minimumAllowedHeight = 1;

    constructor() {
        super();

        this.polygonManager = new PolygonManager(Cesium);

        this.handleBuildingSelected = this.handleBuildingSelected.bind(this);

        this.handleHeightChange = this.handleHeightChange.bind(this);
    }

    connectedCallback() {

        //prevent rendering the menu multiple times
        if (!this.initialized) {
            this.render();
            this.initialized = true;
        }

        //listen for building selection
        document.addEventListener(
            "building-selected",
            this.handleBuildingSelected
        );
    }

    disconnectedCallback() {

        document.removeEventListener(
            "building-selected",
            this.handleBuildingSelected
        );
    }

    render() {

        this.innerHTML = `
            <div class="building-details-overlay">

                <button class="building-details-toggle" id="building_button" type="button"
                    aria-expanded="false" aria-controls="building_panel">
                    <span>Building settings</span>
                    <span class="building-details-arrow">▼</span>
                </button>

                <div class="building-details-panel" id="building_panel" hidden>

                    <div class="building-details-heading">
                        Minimum building height
                    </div>

                    <div class="building-details-input-container">

                        <label for="minimum_height">
                            Building height (m)
                        </label>

                        <input type="number" id="minimum_height" name="minimum_height" min="1" max="100" step="1" value="1">

                    </div>

                    <button type="button" class="building-details-placeholder" id="placeholder_button" >
                        Placeholder
                    </button>
                </div>
            </div>
        `;

        this.buildingButton = this.querySelector("#building_button");

        this.buildingPanel = this.querySelector("#building_panel");

        this.heightInput = this.querySelector("#minimum_height");

        this.buildingButton.addEventListener("click", () => {

            this.isOpen = !this.isOpen;

            this.buildingPanel.hidden = !this.isOpen;

            this.buildingButton.setAttribute(
                "aria-expanded",
                String(this.isOpen)
            );

        });

        //for changes to building height
        this.heightInput.addEventListener(
            "input",
            this.handleHeightChange
        );
    }

    //called when a building type is selected
    handleBuildingSelected(event) {

        this.selectedBuildingType = event.detail.id;

        const minimumHeight = this.polygonManager.getMinimumHeight(this.selectedBuildingType);

        //for things whose height can't be changer
        const fixedTypes = ["Wegen", "Park/groen", "Parkeerplaatsen overdekt"];

        const isFixedHeight = fixedTypes.includes(this.selectedBuildingType);

        this.updateMinimumHeight(minimumHeight, isFixedHeight);
    }

    //update minimum height restriction
    updateMinimumHeight(minimumHeight, isFixedHeight = false) {

        minimumHeight = Number(minimumHeight);

        if (minimumHeight < 1)
        {
            return;
        }

        this.minimumAllowedHeight = minimumHeight;

        this.heightInput.min = this.minimumAllowedHeight;

        if (isFixedHeight) {

            this.heightInput.value = minimumHeight;
            this.heightInput.disabled = true;

        } else {

            this.heightInput.disabled = false;
            this.heightInput.max = 100;

            if (Number(this.heightInput.value) < minimumHeight) {
                this.heightInput.value = minimumHeight;
            }
        }

        this.sendHeightChange();
    }

    //user input
    handleHeightChange() {

        if (this.heightInput.disabled) return;

        let height = Number(this.heightInput.value);

        if (!Number.isNaN(height)) {
            return;
        }

        //prevent height from going below minimum
        if (height < this.minimumAllowedHeight) {

            height = this.minimumAllowedHeight;

            this.heightInput.value = height;
        }

        // Prevent height from exceeding maximum
        if (height > 100) {

            height = 100;

            this.heightInput.value = height;
        }

        this.sendHeightChange();
    }

    sendHeightChange() {

        const height = Number(this.heightInput.value);

        this.dispatchEvent(
            new CustomEvent("height-changed", {
                detail: {
                    height: height
                },
                bubbles: true,
                composed: true
            })
        );
    }
}

customElements.define("building-details", BuildingDetails);
