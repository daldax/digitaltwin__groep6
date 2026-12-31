import {
    aantal_inwoners,
    aantal_inwoners_doel,
    aantal_werkers,
    aantal_werkers_doel,
    natuur_en_groen_procent,
    natuur_en_groen_procent_doel,
    bedrijfsgebouwen_procent,
    bedrijfsgebouwen_procent_doel,
    aantal_parkeerplekken,
    aantal_parkeerplekken_doel,
    vrijstaand_huis_m3,
    rijtjeshuis_m3,
    appartementen_m3,
    bedrijfsgebouwen_m3,
    totale_kosten,
    totale_inkomsten,
    leefbaarheidsscore
} from "./StatistiekenData.js";

function doelIcoon(isBehaald) {
    if (isBehaald) {
        return "✅";
    } else {
        return "❌";
    }
}

// webcompentent documentation used: https://developer.mozilla.org/en-US/docs/Web/API/Web_components/Using_custom_elements
// https://javascript.info/custom-elements
class StatistiekenPaneel extends HTMLElement {
    constructor() {
        super();
    }

    // connectedCallback(): Called each time the element is added to the document.
    // The specification recommends that, as far as possible, developers should
    // implement custom element setup in this callback rather than the constructor.
    // this is the explanation of connectedCallback() from the documenation mentioned earlier
    connectedCallback() {
        console.log("Er is een StatistiekenPaneel aangemaakt! :)");

        const totaal_m3 =
            vrijstaand_huis_m3 +
            rijtjeshuis_m3 +
            appartementen_m3 +
            bedrijfsgebouwen_m3;

        this.innerHTML = `
        <div class="space-y-4">
            <h1 class="text-2xl font-bold">
                <button data-stats-button class="cursor-pointer" type="button">Statistieken</button>
            </h1>

            <div data-stats-inhoud class="space-y-4">

            <section>
                <h2 class="text-lg font-semibold mb-2">Doelen</h2>
                <div class="border border-white/25 rounded-lg p-3 space-y-1 text-sm">
                    <p>Aantal inwoners: ${aantal_inwoners} (het doel is ${aantal_inwoners_doel}) ${doelIcoon(aantal_inwoners >= aantal_inwoners_doel)}</p>
                    <p>Aantal werkers: ${aantal_werkers} (het doel is ${aantal_werkers_doel}) ${doelIcoon(aantal_werkers >= aantal_werkers_doel)}</p>
                    <p>Natuur en groen: ${natuur_en_groen_procent}% (het doel is ${natuur_en_groen_procent_doel}%) ${doelIcoon(natuur_en_groen_procent >= natuur_en_groen_procent_doel)}</p>
                    <p>Bedrijfsgebouwen: ${bedrijfsgebouwen_procent}% (het doel is maximaal ${bedrijfsgebouwen_procent_doel}%) ${doelIcoon(bedrijfsgebouwen_procent <= bedrijfsgebouwen_procent_doel)}</p>
                    <p>Aantal parkeerplekken: ${aantal_parkeerplekken} (het doel is ${aantal_parkeerplekken_doel}) ${doelIcoon(aantal_parkeerplekken >= aantal_parkeerplekken_doel)}</p>
                </div>
            </section>

            <section>
                <h2 class="text-lg font-semibold mb-2">Bebouwing (m3)</h2>
                <div class="border border-white/25 rounded-lg p-3 space-y-1 text-sm">
                    <p>Vrijstaand huis: ${vrijstaand_huis_m3} m3</p>
                    <p>Rijtjeshuis: ${rijtjeshuis_m3} m3</p>
                    <p>Appartementen: ${appartementen_m3} m3</p>
                    <p>Bedrijfsgebouwen: ${bedrijfsgebouwen_m3} m3</p>
                    <p class="font-semibold">Totaal: ${totaal_m3} m3</p>
                </div>
            </section>

            <section>
                <h2 class="text-lg font-semibold mb-2">Geld en Leefbaarheid</h2>
                <div class="border border-white/25 rounded-lg p-3 space-y-1 text-sm">
                    <p>Totale kosten: €${totale_kosten}</p>
                    <p>Totale inkomsten: €${totale_inkomsten}</p>
                    <p>Leefbaarheidsscore: ${leefbaarheidsscore}/10</p>
                </div>
            </section>
            </div>
        </div>
    `;



        const knop = this.querySelector("[data-stats-button]");
        const inhoud = this.querySelector("[data-stats-inhoud]");

        // https://developer.mozilla.org/en-US/docs/Web/API/EventTarget/addEventListener
        knop.addEventListener("click", () => {
            inhoud.classList.toggle("hidden");
        });
    }

}

customElements.define("statistieken-paneel", StatistiekenPaneel);
