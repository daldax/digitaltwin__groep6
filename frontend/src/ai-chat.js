
// Retrieve HTML elements from the DOM
const chatForm = document.getElementById("chat-form");
const messageInput = document.getElementById("message-input");
const chatMessages = document.getElementById("chat-messages");
const sendButton = document.getElementById("send-button");
const modelSelect = document.getElementById("model-select");
const chatStatus = document.getElementById("chat-status");

// Application state
let isGenerating = false;

console.log("AI chat JavaScript loaded");


// ==========================================
// DISPLAY MESSAGES
// ==========================================

function addMessage(role, content) {

    // Create HTML elements
    const messageContainer = document.createElement("div");
    const roleLabel = document.createElement("p");
    const messageBubble = document.createElement("p");

    // Common styling
    messageContainer.className = "max-w-[85%] shrink-0";

    roleLabel.className =
        "text-xs font-medium text-slate-400 mb-2";

    messageBubble.className =
        "rounded-2xl p-4 leading-relaxed text-sm " +
        "whitespace-pre-wrap break-words";

    // User message styling
    if (role === "You") {

        messageContainer.classList.add("self-end");

        roleLabel.classList.add("text-right");

        messageBubble.classList.add(
            "bg-blue-600",
            "text-white"
        );

        // Error message styling
    } else if (role === "Error") {

        messageContainer.classList.add("self-start");

        messageBubble.classList.add(
            "bg-red-950",
            "text-red-300"
        );

        // Assistant message styling
    } else {

        messageContainer.classList.add("self-start");

        messageBubble.classList.add(
            "bg-slate-800",
            "text-slate-100"
        );
    }

    // Insert the actual text
    roleLabel.textContent = role.toUpperCase();
    messageBubble.textContent = content;

    // Assemble the HTML elements
    messageContainer.appendChild(roleLabel);
    messageContainer.appendChild(messageBubble);

    // Add message to conversation
    chatMessages.appendChild(messageContainer);

    // Automatically scroll to the latest message
    chatMessages.scrollTop = chatMessages.scrollHeight;
}


// ==========================================
// RETRIEVE AVAILABLE AI MODELS
// ==========================================

async function loadModels() {

    try {

        // Send GET request to Spring Boot through Vite
        const response = await fetch("/api/models");

        // Check HTTP response status
        if (!response.ok) {
            throw new Error(`HTTP error: ${response.status}`);
        }

        // Deserialize JSON response
        const data = await response.json();

        // Check whether any models are available
        if (!Array.isArray(data.models) ||
            data.models.length === 0) {

            throw new Error("No AI models installed");
        }

        // Remove temporary dropdown options
        modelSelect.replaceChildren();

        for (const model of data.models) {

            const option = document.createElement("option");

            const location = model.server === "local"
                ? "Laptop"
                : "Desktop";

            option.value = JSON.stringify({
                model: model.name,
                server: model.server
            });

            option.textContent = `${model.name} — ${location}`;

            modelSelect.appendChild(option);
        }

        // Enable the interface
        modelSelect.disabled = false;
        sendButton.disabled = false;

        chatStatus.textContent = "Local AI ready";

        console.log("Available models:", data.models);

    } catch (error) {

        modelSelect.replaceChildren();

        const option = document.createElement("option");
        option.textContent = "Models unavailable";
        option.value = "";

        modelSelect.appendChild(option);

        chatStatus.textContent = "Unable to load models";

        addMessage("Error", error.message);

        console.error(error);
    }
}


// ==========================================
// SEND CHAT MESSAGE
// ==========================================

chatForm.addEventListener("submit", async (event) => {

    // Prevent the browser from reloading the page
    event.preventDefault();

    // Prevent overlapping requests
    if (isGenerating) {
        return;
    }

    //retrieve user input
    const message = messageInput.value.trim();
    const selectedValue = modelSelect.value;

    if (!message || !selectedValue) {
        return;
    }

    const selectedModel = JSON.parse(selectedValue);

    const model = selectedModel.model;
    const server = selectedModel.server;

    // Display the user's message
    addMessage("You", message);

    // Clear the input field
    messageInput.value = "";

    // Update application state
    isGenerating = true;

    // Disable controls while generating
    sendButton.disabled = true;
    modelSelect.disabled = true;

    sendButton.textContent = "Generating...";
    chatStatus.textContent = "Waiting for " + model + "...";

    try {

        // Send POST request to our Spring Boot backend
        const response = await fetch("/api/chat", {

            method: "POST",

            headers: {
                "Content-Type": "application/json"
            },

            // Serialize JavaScript object into JSON
            body: JSON.stringify({
                model: model,
                message: message,
                server: server
            })
        });

        // Check whether the request succeeded
        if (!response.ok) {
            throw new Error(`HTTP error: ${response.status}`);
        }

        // Deserialize the JSON response
        const data = await response.json();

        // Display the AI-generated answer
        addMessage("Assistant", data.message);

        chatStatus.textContent = "Local AI ready";

    } catch (error) {

        // Display errors inside the conversation
        addMessage("Error", error.message);

        chatStatus.textContent = "Request failed";

        console.error(error);

    } finally {

        // Restore application state
        isGenerating = false;

        // Re-enable controls
        sendButton.disabled = false;
        modelSelect.disabled = false;

        sendButton.textContent = "Send";

        // Return focus to the input field
        messageInput.focus();
    }
});


// ==========================================
// INITIALIZE APPLICATION
// ==========================================

loadModels();
