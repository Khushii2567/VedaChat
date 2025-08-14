const GEMINI_API_KEY = "AIzaSyDGcogi9q7qPm2oU8FVoLETmIZjJQxdM8Q"; // Replace with your actual key

const chatbotToggler = document.querySelector(".chatbot-toggler");
const closeBtn = document.querySelector(".close-btn");
const chatbox = document.querySelector(".chatbox");
const chatInput = document.querySelector(".chat-input textarea");
const sendChatBtn = document.querySelector(".chat-input span");

let userMessage = null;
const inputInitHeight = chatInput.scrollHeight;

const createChatLi = (message, className) => {
    const chatLi = document.createElement("li");
    chatLi.classList.add("chat", className);
    let chatContent =
        className === "outgoing"
            ? `<p></p>`
            : `<span class="material-symbols-outlined">smart_toy</span><p></p>`;
    chatLi.innerHTML = chatContent;
    chatLi.querySelector("p").textContent = message;
    return chatLi;
};

async function getAyurvedaResponse(message) {
    const systemPrompt = `
You are an Ayurveda expert. Answer all questions related to Ayurveda in simple language.
Explain about Ayurvedic plants, benefits, diet, lifestyle, and remedies for different diseases.
If a question is not related to Ayurveda, reply:
"I am an Ayurveda expert, so please ask me questions related to Ayurveda."
`;

    try {
        const res = await fetch(
            `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${GEMINI_API_KEY}`,
            {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    contents: [
                        { parts: [{ text: `${systemPrompt}\nUser: ${message}` }] }
                    ]
                })
            }
        );
        const data = await res.json();
        return (
            data.candidates?.[0]?.content?.parts?.[0]?.text ||
            "Sorry, I couldn’t find an answer."
        );
    } catch (err) {
        console.error(err);
        return "Something went wrong. Please try again.";
    }
}

const generateResponse = async (chatElement) => {
    const messageElement = chatElement.querySelector("p");
    const reply = await getAyurvedaResponse(userMessage);
    messageElement.textContent = reply;
    chatbox.scrollTo(0, chatbox.scrollHeight);
};

const handleChat = () => {
    userMessage = chatInput.value.trim();
    if (!userMessage) return;

    chatbox.appendChild(createChatLi(userMessage, "outgoing"));
    chatbox.scrollTo(0, chatbox.scrollHeight);

    chatInput.value = "";
    chatInput.style.height = `${inputInitHeight}px`;

    setTimeout(() => {
        const incomingChatLi = createChatLi("Thinking...", "incoming");
        chatbox.appendChild(incomingChatLi);
        chatbox.scrollTo(0, chatbox.scrollHeight);
        generateResponse(incomingChatLi);
    }, 600);
};

chatInput.addEventListener("input", () => {
    chatInput.style.height = `${inputInitHeight}px`;
    chatInput.style.height = `${chatInput.scrollHeight}px`;
});

chatInput.addEventListener("keydown", (e) => {
    if (e.key === "Enter" && !e.shiftKey && window.innerWidth > 800) {
        e.preventDefault();
        handleChat();
    }
});

sendChatBtn.addEventListener("click", handleChat);
closeBtn.addEventListener("click", () =>
    document.body.classList.remove("show-chatbot")
);
chatbotToggler.addEventListener("click", () =>
    document.body.classList.toggle("show-chatbot")
);
