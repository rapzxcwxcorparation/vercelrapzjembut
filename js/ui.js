// Configuration
const CONFIG = {
    GEMINI_API_KEY: "AIzaSyBv0GKJnkOVz5owVRDFOGfrzTXRASJRaIE",
    GEMINI_API_URL: "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent",
    
    DEEPSEEK_API_KEY: "sk-f966e1283fe44072be65c735d58501ee",
    DEEPSEEK_API_URL: "https://api.deepseek.com/v1/chat/completions",

    // Custom Avatars
    AI_AVATAR: "assets/images/ai-avatar.jpg",
    USER_AVATAR: "assets/images/user-avatar.jpg",

    // Email configuration for comments
    EMAIL_SERVICE: "rapzceo@gmail.com",
    
    // Storage keys
    STORAGE_KEYS: {
        CHATS: "rapz_chats",
        CURRENT_CHAT: "rapz_current_chat",
        THEME: "rapz_theme"
    }
};

// State
let chats = [];
let currentChatId = null;
let currentMode = "gemini"; // gemini or deepseek