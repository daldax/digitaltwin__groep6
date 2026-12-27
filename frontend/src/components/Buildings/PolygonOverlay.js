// for selecting an building to see its stats and stuff

import "/src/components/Buildings/Styling/PolygonOverlayStyle.css";

class PolygonOverlay extends HTMLElement {
    isOpen = true;

    constructor() {
        super();
    }

    connectedCallback() {
        if (this.initialized) return;
        this.initialized = true;

        this.innerHTML = `
            <div class="polygon-overlay">

                <button class="polygon-toggle"
                    id="polygon_button"
                    aria-expanded="true"
                    type="button">

                    <span>Polygon information</span>
                    <span class="arrow">▼</span>
                </button>

                <div class="polygon-panel" id="polygon_panel">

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
    }


    setPolygon(building) {

        if (!building || !building.positions?.length) {
            console.warn("Invalid building object.");
            return;
        }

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

        const type = building.type ?? "Unknown";

        this.querySelector("#polygon_type").textContent = type;

        const coordinatesContainer =this.querySelector("#polygon_coordinates");

        coordinatesContainer.innerHTML = "";

        coordinates.forEach((point, index) => {

            const coordinateElement = document.createElement("div");

            coordinateElement.className = "coordinate-value";

            coordinateElement.innerHTML = `
            <span>${index + 1}.</span>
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
}

customElements.define("polygon-overlay", PolygonOverlay);
