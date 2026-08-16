// =======================
// Translate Text
// =======================

async function translateText() {

    let text = document.getElementById("inputText").value.trim();
    let source = document.getElementById("sourceLanguage").value;
    let target = document.getElementById("targetLanguage").value;
    let output = document.getElementById("outputText");
    let translateBtn = document.getElementById("translateBtn");

    if (text === "") {
        alert("Please enter some text.");
        return;
    }

    // Show Loading
    translateBtn.innerHTML = "⏳ Translating...";
    translateBtn.disabled = true;

    output.value = "Please wait...";

    try {
        // Primary: Google Translate API (Supports Korean 'ko' and 100+ languages without API key limits)
        let googleUrl = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=${source}&tl=${target}&dt=t&q=${encodeURIComponent(text)}`;
        let response = await fetch(googleUrl);

        if (response.ok) {
            let data = await response.json();
            if (data && data[0]) {
                let translatedText = data[0].map(item => item[0]).join("");
                output.value = translatedText;
                saveHistory(text, translatedText);
                return;
            }
        }

        // Fallback: MyMemory Translation API
        let myMemoryUrl = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(text)}&langpair=${source}|${target}`;
        let mmResponse = await fetch(myMemoryUrl);
        if (mmResponse.ok) {
            let mmData = await mmResponse.json();
            if (mmData.responseData && mmData.responseData.translatedText) {
                output.value = mmData.responseData.translatedText;
                saveHistory(text, mmData.responseData.translatedText);
                return;
            }
        }

        throw new Error("Translation service unavailable");

    } catch (error) {

        console.error("Translation Error:", error);
        output.value = "";

        alert("Something went wrong. Please check your network and try again.");

    } finally {

        // Restore Button
        translateBtn.innerHTML = "🌐 Translate";
        translateBtn.disabled = false;

    }

}

// =======================
// Copy Text
// =======================

async function copyText() {

    let text = document.getElementById("outputText").value;

    if (text === "") {
        alert("Nothing to copy!");
        return;
    }

    try {

        await navigator.clipboard.writeText(text);

        alert("Copied Successfully!");

    } catch {

        alert("Copy Failed!");

    }

}

// =======================
// Swap Languages
// =======================

function swapLanguages() {

    let source = document.getElementById("sourceLanguage");
    let target = document.getElementById("targetLanguage");

    let tempLang = source.value;
    source.value = target.value;
    target.value = tempLang;

    let input = document.getElementById("inputText");
    let output = document.getElementById("outputText");

    let tempText = input.value;
    input.value = output.value;
    output.value = tempText;

}

// =======================
// Speak Translation
// =======================

function speakText() {

    let text = document.getElementById("outputText").value;

    if (text === "") {

        alert("Nothing to speak!");

        return;

    }

    let speech = new SpeechSynthesisUtterance();

    speech.text = text;

    speech.lang = document.getElementById("targetLanguage").value;

    speech.rate = 1;
    speech.pitch = 1;
    speech.volume = 1;

    window.speechSynthesis.speak(speech);

}

// =======================
// Voice Input
// =======================

function startListening() {

    const SpeechRecognition =
        window.SpeechRecognition || window.webkitSpeechRecognition;

    if (!SpeechRecognition) {

        alert("Speech Recognition not supported.");

        return;

    }

    const recognition = new SpeechRecognition();

    recognition.lang = document.getElementById("sourceLanguage").value;

    recognition.interimResults = false;

    recognition.maxAlternatives = 1;

    recognition.start();

    recognition.onresult = function (event) {

        document.getElementById("inputText").value =
            event.results[0][0].transcript;

    };

    recognition.onerror = function (event) {

        console.log(event);

        alert("Voice Error : " + event.error);

    };

}

// =======================
// Dark Mode
// =======================

function toggleTheme() {

    document.body.classList.toggle("dark");

    let btn = document.getElementById("themeBtn");

    if (document.body.classList.contains("dark")) {

        btn.innerHTML = "☀️ Light Mode";

    } else {

        btn.innerHTML = "🌙 Dark Mode";

    }

}

// =======================
// Translation History
// =======================

function saveHistory(original, translated) {

    let history = JSON.parse(localStorage.getItem("history")) || [];

    history.unshift({
        original,
        translated
    });

    if (history.length > 10) {
        history.pop();
    }

    localStorage.setItem("history", JSON.stringify(history));

    loadHistory();

}

function loadHistory() {

    let history = JSON.parse(localStorage.getItem("history")) || [];

    let historyList = document.getElementById("historyList");

    historyList.innerHTML = "";

    history.forEach(item => {

        let li = document.createElement("li");

        li.innerHTML = `
            <strong>${item.original}</strong><br>
            ${item.translated}
        `;

        historyList.appendChild(li);

    });

}

// =======================
// Load Languages
// =======================

function loadLanguages() {

    let source = document.getElementById("sourceLanguage");
    let target = document.getElementById("targetLanguage");

    source.innerHTML = "";
    target.innerHTML = "";

    for (let code in languages) {

        let option1 = document.createElement("option");
        option1.value = code;
        option1.textContent = languages[code];

        let option2 = document.createElement("option");
        option2.value = code;
        option2.textContent = languages[code];

        source.appendChild(option1);
        target.appendChild(option2);

    }

    // Default Languages
    source.value = "en";
    target.value = "hi";

}

// =======================
// On Page Load
// =======================

window.onload = function () {

    loadLanguages();

    loadHistory();

};