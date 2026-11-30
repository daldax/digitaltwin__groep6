
/*this script is responsible for the selecting buttons for what type of object to place*/

// Stores the currently selected object type. it uses window because then main.js can access it
window.selectedObjectType = null;

//gets all selectable buttons
const buttons = document.querySelectorAll(".pickable");

// responsible for the polygon type picker. uses the id to see what is selected
function selectButton(id) {
    buttons.forEach(button => {
        button.classList.remove("selected");
    });

    // this bit finds the first element in overlay. its used to assign in right at the start
    const selectedButton = document.querySelector(
        `.pickable[data-id="${id}"]`
    );

    if (selectedButton) {
        selectedButton.classList.add("selected");

        // Store the selected Id in the variable
        window.selectedObjectType = id;

        selectItem(id);
    }
}

// Handle clicks
buttons.forEach(button => {
    button.addEventListener("click", () => {
        selectButton(button.dataset.id);
    });
});

// Default selection on startup
selectButton("Vrijstaand huis");