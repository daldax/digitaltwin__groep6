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

        const totaal_m3 =
            vrijstaand_huis_m3 +
            rijtjeshuis_m3 +
            appartementen_m3 +
            bedrijfsgebouwen_m3;

        this.innerHTML = `
        <button
            id="statistieken_knop"
            class="fixed top-4 right-4 z-50 bg-[#303336] text-[#edffff] border border-[#444] px-3 py-1.5 rounded text-sm font-medium shadow cursor-pointer hover:bg-[#48b] hover:border-[#aef]"
        >
            Statistieken
        </button>
        
        // https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/aside
        <aside
            id="statistieken_paneel"
            class="hidden fixed top-16 right-4 z-40 w-[400px] h-[600px] overflow-y-auto bg-[#303336] text-[#edffff] border border-[#444] p-4 rounded shadow-lg"
        >
        <section>
    <h2>Doelen</h2>
    <p>Aantal inwoners: ${aantal_inwoners} (het doel is ${aantal_inwoners_doel})</p>
    <p>Aantal werkers: ${aantal_werkers} (het doel is ${aantal_werkers_doel})</p>
    <p>Natuur en groen: ${natuur_en_groen_procent}% (het doel is ${natuur_en_groen_procent_doel}%)</p>
    <p>Bedrijfsgebouwen: ${bedrijfsgebouwen_procent}% (het doel is maximaal ${bedrijfsgebouwen_procent_doel}%)</p>
    <p>Aantal parkeerplekken: ${aantal_parkeerplekken} (het doel is ${aantal_parkeerplekken_doel})</p>
</section>
<br>
<section>
    <h2>Bebouwing (m3)</h2>
    <p>Vrijstaand huis: ${vrijstaand_huis_m3} m3</p>
    <p>Rijtjeshuis: ${rijtjeshuis_m3} m3</p>
    <p>Appartementen: ${appartementen_m3} m3</p>
    <p>Bedrijfsgebouwen: ${bedrijfsgebouwen_m3} m3</p>
    <p>Totaal: ${totaal_m3} m3</p>
</section>
<br>
<section>
    <h2>Geld en Leefbaarheid</h2>
    <p>Totale kosten: €${totale_kosten}</p>
    <p>Totale inkomsten: €${totale_inkomsten}</p>
    <p>Leefbaarheidsscore: ${leefbaarheidsscore}/10</p>
</section>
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
