const messages = document.getElementById("messages");
const form = document.getElementById("chatForm");
const input = document.getElementById("userInput");
const micBtn = document.getElementById("micBtn");
const micLabel = document.getElementById("micLabel");
const voiceSupport = document.getElementById("voiceSupport");

function addMessage(text, who) {
  const el = document.createElement("div");
  el.className = `bubble ${who}`;
  el.textContent = text;
  messages.appendChild(el);
  messages.scrollTop = messages.scrollHeight;
}
function speak(text) {
  if ("speechSynthesis" in window) {
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = 1;
    window.speechSynthesis.speak(utterance);
  }
}
function reply(text) {
  addMessage(text, "assistant");
  speak(text);
}
function handleCommand(raw) {
  const text = raw.trim();
  if (!text) return;
  addMessage(text, "user");
  const q = text.toLowerCase();

  if (/\b(hello|hi|hey)\b/.test(q)) {
    reply("Hello. I am JARVIS. How can I help you?");
  } else if (q.includes("time")) {
    reply("The time is " + new Date().toLocaleTimeString([], {hour:"numeric", minute:"2-digit"}));
  } else if (q.includes("date") || q.includes("today")) {
    reply("Today is " + new Date().toLocaleDateString([], {weekday:"long", year:"numeric", month:"long", day:"numeric"}));
  } else if (q.includes("open youtube")) {
    reply("Opening YouTube.");
    window.open("https://www.youtube.com", "_blank", "noopener");
  } else if (q.includes("open google")) {
    reply("Opening Google.");
    window.open("https://www.google.com", "_blank", "noopener");
  } else if (q.startsWith("search for ")) {
    const query = text.slice(11).trim();
    reply("Searching the web for " + query + ".");
    window.open("https://www.google.com/search?q=" + encodeURIComponent(query), "_blank", "noopener");
  } else if (q === "help" || q.includes("what can you do")) {
    reply("I can tell you the time and date, open Google or YouTube, and search the web. More abilities can be added later.");
  } else {
    reply("I heard: " + text + ". I do not have an action for that command yet. Try saying help.");
  }
}
form.addEventListener("submit", event => {
  event.preventDefault();
  handleCommand(input.value);
  input.value = "";
});
document.getElementById("clearBtn").addEventListener("click", () => {
  messages.replaceChildren();
  reply("Conversation cleared. Ready for your next command.");
});

const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
if (SpeechRecognition) {
  const recognition = new SpeechRecognition();
  recognition.lang = navigator.language || "en-US";
  recognition.interimResults = false;
  recognition.maxAlternatives = 1;
  recognition.onstart = () => {
    micBtn.classList.add("listening");
    micLabel.textContent = "LISTENING...";
  };
  recognition.onend = () => {
    micBtn.classList.remove("listening");
    micLabel.textContent = "TAP TO SPEAK";
  };
  recognition.onerror = event => {
    reply("Voice recognition error: " + event.error + ". You can type your command instead.");
  };
  recognition.onresult = event => handleCommand(event.results[0][0].transcript);
  micBtn.addEventListener("click", () => {
    try { recognition.start(); }
    catch (_) { reply("The microphone is busy. Please try again."); }
  });
} else {
  micBtn.disabled = true;
  micLabel.textContent = "VOICE NOT SUPPORTED";
  voiceSupport.textContent = "This browser does not support speech recognition. You can still type commands.";
}
