// Chat Management Functions

function loadChatHistory() {
    const savedTheme = localStorage.getItem(CONFIG.STORAGE_KEYS.THEME);
    if (savedTheme) {
        document.body.className = savedTheme;
    }
    
    // Load chats from localStorage
    chats = JSON.parse(localStorage.getItem(CONFIG.STORAGE_KEYS.CHATS) || "[]");
    currentChatId = localStorage.getItem(CONFIG.STORAGE_KEYS.CURRENT_CHAT) || null;
    
    renderChatHistory();
    
    if (chats.length === 0) {
        createNewChat();
    }
}

function createNewChat() {
    const chatId = Date.now();
    const newChat = {
        id: chatId,
        title: `Percakapan ${new Date().toLocaleTimeString()}`,
        messages: [],
        createdAt: new Date().toISOString(),
        mode: currentMode
    };
    
    chats.unshift(newChat);
    currentChatId = chatId;
    saveChats();
    renderChatHistory();
    renderCurrentChat();
    sidebar.classList.remove('open');
    
    // Add welcome message
    addMessage('ai', '👋 Halo! Saya RapZxzZyGPT AI Assistant. Ada yang bisa saya bantu hari ini?', true, true);
}

function getCurrentChat() {
    return chats.find(chat => chat.id == currentChatId);
}

async function sendMessage() {
    const message = userInput.value.trim();
    if (!message) return;

    // Add user message
    addMessage('user', message);
    userInput.value = '';
    userInput.style.height = 'auto';
    sendBtn.disabled = true;

    // Show typing indicator
    typingIndicator.classList.add('show');
    scrollToBottom();

    try {
        let aiResponse;
        if (currentMode === 'gemini') {
            aiResponse = await callGeminiAPI(message);
        } else {
            aiResponse = await callDeepSeekAPI(message);
        }

        // Add AI response with typewriter effect
        addMessage('ai', aiResponse, true, true);
        
        // Update chat title if it's the first message
        const chat = getCurrentChat();
        if (chat && chat.messages.length === 2) {
            chat.title = message.substring(0, 30) + (message.length > 30 ? '...' : '');
            chat.mode = currentMode;
            saveChats();
            renderChatHistory();
        }
        
    } catch (error) {
        console.error('Error:', error);
        addMessage('ai', '❌ Maaf, terjadi kesalahan. Silakan coba lagi.', true, false);
    } finally {
        typingIndicator.classList.remove('show');
        userInput.focus();
    }
}

async function callGeminiAPI(prompt) {
    const response = await fetch(`${CONFIG.GEMINI_API_URL}?key=${CONFIG.GEMINI_API_KEY}`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({
            contents: [{
                parts: [{ text: prompt }]
            }],
            generationConfig: {
                temperature: 0.7,
                topK: 40,
                topP: 0.95,
                maxOutputTokens: 2048,
            }
        })
    });

    if (!response.ok) {
        throw new Error(`Gemini API error: ${response.status}`);
    }

    const data = await response.json();
    return data?.candidates?.[0]?.content?.parts?.[0]?.text || 'Maaf, tidak ada respons yang dihasilkan.';
}

async function callDeepSeekAPI(prompt) {
    const response = await fetch(CONFIG.DEEPSEEK_API_URL, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${CONFIG.DEEPSEEK_API_KEY}`
        },
        body: JSON.stringify({
            model: "deepseek-chat",
            messages: [
                {
                    role: "user",
                    content: prompt
                }
            ],
            stream: false
        })
    });

    if (!response.ok) {
        throw new Error(`DeepSeek API error: ${response.status}`);
    }

    const data = await response.json();
    return data?.choices?.[0]?.message?.content || 'Maaf, tidak ada respons yang dihasilkan.';
}

async function analyzeImage(file, prompt) {
    // Gemini Vision API implementation would go here
    // For now, we'll just send a normal message
    setTimeout(() => {
        addMessage('ai', `🖼️ Saya telah menerima gambar Anda. Fitur analisis gambar lengkap akan segera hadir!`);
    }, 1000);
}

function saveChats() {
    localStorage.setItem(CONFIG.STORAGE_KEYS.CHATS, JSON.stringify(chats));
    localStorage.setItem(CONFIG.STORAGE_KEYS.CURRENT_CHAT, currentChatId);
}

function confirmDeleteAll() {
    if (confirm('Hapus semua riwayat chat? Tindakan ini tidak dapat dibatalkan.')) {
        chats = [];
        currentChatId = null;
        saveChats();
        renderChatHistory();
        renderCurrentChat();
    }
}

// Initialize when DOM is loaded
document.addEventListener('DOMContentLoaded', function() {
    initializeUI();
});