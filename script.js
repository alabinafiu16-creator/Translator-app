// --- 1. INITIALIZATION & THEME TOGGLE ---
const themeToggle = document.getElementById('themeToggle');
const body = document.body;

// Load Dark Mode Preference
if (localStorage.getItem('darkMode') === 'true') {
    body.classList.add('dark-mode');
    themeToggle.innerHTML = '<i class="fas fa-sun"></i>';
}

themeToggle.addEventListener('click', () => {
    body.classList.toggle('dark-mode');
    const isDark = body.classList.contains('dark-mode');
    localStorage.setItem('darkMode', isDark);
    themeToggle.innerHTML = isDark ? '<i class="fas fa-sun"></i>' : '<i class="fas fa-moon"></i>';
});

// --- 2. TRANSLATION LOGIC ---
const translateBtn = document.getElementById('translateBtn');
const inputText = document.getElementById('inputText');
const outputText = document.getElementById('outputText');
const sourceLang = document.getElementById('sourceLang');
const targetLang = document.getElementById('targetLang');

translateBtn.addEventListener('click', async () => {
    const text = inputText.value.trim();
    if (!text) return;

    outputText.value = "Translating... Please wait.";
    
    const src = sourceLang.value;
    const tgt = targetLang.value;
    
    // Using MyMemory API (Free)
    const url = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(text)}&langpair=${src}|${tgt}`;

    try {
        const response = await fetch(url);
        const data = await response.json();
        if(data.responseData.translatedText) {
            outputText.value = data.responseData.translatedText;
        } else {
            outputText.value = "Translation error. Check your connection.";
        }
    } catch (error) {
        outputText.value = "Unable to connect to the translation server.";
    }
});

// --- 3. VOICE RECOGNITION (Speech to Text) ---
const voiceBtn = document.getElementById('voiceBtn');
const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;

if (SpeechRecognition) {
    const recognition = new SpeechRecognition();
    
    voiceBtn.addEventListener('click', () => {
        recognition.lang = sourceLang.value === 'Autodetect' ? 'en-US' : sourceLang.value;
        inputText.value = "Listening...";
        recognition.start();
    });

    recognition.onresult = (event) => {
        inputText.value = event.results[0][0].transcript;
        translateBtn.click(); // Auto-translate after speaking
    };
} else {
    voiceBtn.style.display = 'none'; // Hide if browser doesn't support
}

// --- 4. CAMERA TRANSLATION (OCR) ---
const cameraInput = document.getElementById('cameraInput');

cameraInput.addEventListener('change', (event) => {
    const file = event.target.files[0];
    if (!file) return;

    inputText.value = "Scanning image for text... Please wait.";

    Tesseract.recognize(
        file,
        'eng', // Default to English OCR
        { logger: m => console.log(m) }
    ).then(({ data: { text } }) => {
        inputText.value = text;
        translateBtn.click();
    }).catch(() => {
        inputText.value = "Failed to extract text from image.";
    });
});

// --- 5. UTILITY BUTTONS (Clear & Copy) ---
document.getElementById('clearBtn').addEventListener('click', () => {
    inputText.value = "";
    outputText.value = "";
});

document.getElementById('copyBtn').addEventListener('click', () => {
    if (outputText.value && outputText.value !== "Translating...") {
        navigator.clipboard.writeText(outputText.value);
        alert("Translation copied to clipboard!");
    }
});

// --- 6. FAVORITES SYSTEM ---
const saveBtn = document.getElementById('saveBtn');
const favoritesList = document.getElementById('favoritesList');
let favorites = JSON.parse(localStorage.getItem('fav_translations')) || [];

function renderFavorites() {
    favoritesList.innerHTML = '';
    favorites.forEach((fav, index) => {
        const li = document.createElement('li');
        li.innerHTML = `
            <span><strong>${fav.src} > ${fav.tgt}:</strong> ${fav.text}</span>
            <i class="fas fa-trash delete-fav" onclick="removeFavorite(${index})"></i>
        `;
        favoritesList.appendChild(li);
    });
}

saveBtn.addEventListener('click', () => {
    if (!outputText.value || outputText.value.includes("...")) return;
    
    const entry = {
        src: sourceLang.value,
        tgt: targetLang.value,
        text: outputText.value
    };
    
    favorites.push(entry);
    localStorage.setItem('fav_translations', JSON.stringify(favorites));
    renderFavorites();
});

window.removeFavorite = (index) => {
    favorites.splice(index, 1);
    localStorage.setItem('fav_translations', JSON.stringify(favorites));
    renderFavorites();
};

// Initial Render
renderFavorites();

