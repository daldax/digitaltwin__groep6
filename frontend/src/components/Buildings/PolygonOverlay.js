// for selecting an building to see its stats and stuff

import "/src/components/Buildings/Styling/PolygonOverlayStyle.css";
import { PolygonManager } from "../../polygons/PolygonManager.js";


class PolygonOverlay extends HTMLElement {
    isOpen = true;

    //for height changes
    minimumAllowedHeight = 1;
    maximumAllowedHeight = 100;

    constructor() {
        super();

        this.polygonManager = new PolygonManager(Cesium);
    }

    connectedCallback() {
        if (this.initialized) return;
        this.initialized = true;

        this.innerHTML = `
            <div class="polygon-overlay">

                <button class="polygon-toggle"
                    id="polygon_button"
                    aria-expanded="false"
                    type="button">

                    <span>Polygon information</span>
                    <span class="arrow">▼</span>
                </button>

                <div class="polygon-panel" id="polygon_panel" hidden>

                    <div class="polygon-heading">
                        Polygon type
                    </div>

                    <div class="polygon-stat">
                        <span>Type</span>
                        <strong id="polygon_type">--</strong>
                    </div>

                    <div class="polygon-heading">
                        Coordinates
                    </div>

                    <div class="polygon-coordinate" id="polygon_coordinates">
                    </div>

                    <div class="polygon-stat">
                        <span>Height</span>
                        <strong id="polygon_height">--</strong>
                    </div>
                    
                     <div class="building-height-input-container">

                        <label for="height">
                            Adjust height (m)
                        </label>

                        <input type="number" id="height" name="height" min="1" max="100" step="1" value="1">
                    </div>

                    <button type="button" class="building-height-commit" id="commit_button" >
                        Commit
                    </button>
                    
                    <button class="polygon-delete" id="polygon_delete" type="button">
                        Delete building
                    </button>
                </div>
            </div>
        `;

        const button = this.querySelector("#polygon_button");
        const panel = this.querySelector("#polygon_panel");

        button.addEventListener("click", () => {
            this.isOpen = !this.isOpen;

            panel.hidden = !this.isOpen;

            button.setAttribute("aria-expanded", String(this.isOpen));
        });

        const commitButton = this.querySelector("#commit_button");
        const heightInput = this.querySelector("#height");

        commitButton.addEventListener("click", () => {
            this.handleHeightCommit();
        });

        const deleteButton = this.querySelector("#polygon_delete");

        deleteButton.addEventListener("click", () => {
            if (!this.selectedBuildingId) return;

            this.dispatchEvent(new CustomEvent("delete-building", {
                detail: {
                    id: this.selectedBuildingId
                },
                bubbles: true
            }));
        });
    }


    setPolygon(building) {

        if (!building || !building.positions?.length) {
            console.warn("Invalid building object.");
            return;
        }

        this.selectedBuildingId = building.id;

        //to cesium cartesian3 objects
        const positions = building.positions.map(position =>
            new Cesium.Cartesian3(
                position.x,
                position.y,
                position.z
            )
        );

        //cartesian to coordinates
        const coordinates = positions.map(position => {
            const cartographic = Cesium.Cartographic.fromCartesian(position);

            return {
                longitude: Cesium.Math.toDegrees(cartographic.longitude),
                latitude: Cesium.Math.toDegrees(cartographic.latitude),
                height: cartographic.height
            };
        });

        const height = building.height;

        this.querySelector("#height").value = height;

        const fixedTypes = ["Wegen", "Park/groen", "Parkeerplaatsen"];

        const minimumHeight = this.polygonManager.getMinimumHeight(building.type);

        this.updateMinimumHeight(
            minimumHeight,
            fixedTypes.includes(building.type)
        );

        const type = building.type ?? "Unknown";

        this.querySelector("#polygon_type").textContent = type;

        const coordinatesContainer =this.querySelector("#polygon_coordinates");

        coordinatesContainer.innerHTML = "";

        coordinates.forEach((point, index) => {

            const coordinateElement = document.createElement("div");

            coordinateElement.className = "coordinate-value";

            coordinateElement.innerHTML = `
            <span>${index + 1}. &nbsp;</span>
            <strong>
                ${point.longitude.toFixed(6)}°,
                ${point.latitude.toFixed(6)}°
            </strong>
        `;

            coordinatesContainer.appendChild(coordinateElement);
        });


        this.querySelector("#polygon_height").textContent =`${height.toFixed(2)} m`;

        this.dispatchEvent(new CustomEvent("polygon-selected", {
            detail: {
                id: building.id,
                type,
                height,
                coordinates
            },
            bubbles: true
        }));
    }

    //set the new minimum height
    updateMinimumHeight(minimumHeight, isFixedHeight = false) {

        minimumHeight = Number(minimumHeight);

        if (!Number.isFinite(minimumHeight) || minimumHeight < 1) {
            return;
        }

        this.minimumAllowedHeight = minimumHeight;

        const heightInput = this.querySelector("#height");

        heightInput.min = minimumHeight;
        heightInput.max = this.maximumAllowedHeight;

        if (isFixedHeight) {

            heightInput.value = minimumHeight;
            heightInput.disabled = true;

        } else {

            heightInput.disabled = false;

            if (Number(heightInput.value) < minimumHeight) {
                heightInput.value = minimumHeight;
            }
        }
    }

    //see if good height is put through on commit
    handleHeightCommit() {

        const heightInput = this.querySelector("#height");

        if (!this.selectedBuildingId) return;

        if (heightInput.disabled) return;

        let height = Number(heightInput.value);

        //no going bellow minimum
        if (height < this.minimumAllowedHeight) {

            height = this.minimumAllowedHeight;
            heightInput.value = height;
        }

        //no over maximum
        if (height > this.maximumAllowedHeight) {

            height = this.maximumAllowedHeight;
            heightInput.value = height;
        }

        this.sendHeightCommit(height);
    }


//sends the commited height
    sendHeightCommit(height) {

        this.dispatchEvent(
            new CustomEvent("commit-building-height", {
                detail: {
                    id: this.selectedBuildingId,
                    height: height
                },
                bubbles: true,
                composed: true
            })
        );
    }
}

customElements.define("polygon-overlay", PolygonOverlay);
