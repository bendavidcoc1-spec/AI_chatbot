import os
from pathlib import Path
from dotenv import load_dotenv

load_dotenv()

BASE_DIR = Path(__file__).parent.absolute()
DATA_DIR = BASE_DIR / "data"
DATA_DIR.mkdir(exist_ok=True)

GOOGLE_API_KEY = os.getenv("GOOGLE_API_KEY", "")
ADMIN_KEY = os.getenv("ADMIN_KEY", "admin123")

EMPLOYEES_FILE = DATA_DIR / "employees.xlsx"
COMMON_FIXES_FILE = DATA_DIR / "common_fixes.json"
TICKETS_FILE = DATA_DIR / "tickets.jsonl"

EMPLOYEE_ID_PATTERN = r"^EMP\d{3,6}$"

SENSITIVE_PATTERNS = [
    r"\b\d{3}-\d{2}-\d{4}\b",
    r"\b\d{4}[\s-]?\d{4}[\s-]?\d{4}[\s-]?\d{4}\b",
    r"password\s*[:=]\s*\S+",
    r"api[_-]?key\s*[:=]\s*\S+",
    r"token\s*[:=]\s*\S+",
]

AI_MODEL = "gemini-1.5-flash"
AI_TEMPERATURE = 0.5
AI_MAX_TOKENS = 800

PRIORITY_CONFIG = {
    "BLOCKING_KEYWORDS": [
        "urgent", "critical", "emergency", "down", "broken", "crash",
        "security", "breach", "lost", "cannot", "blocked", "offline",
        "unable", "fail", "error", "stop", "stuck", "freeze"
    ],
    "CRITICAL_CATEGORIES": ["VPN", "Network", "Password", "Email", "Security"],
    "MEDIUM_CATEGORIES": ["Hardware", "Software", "Performance", "Storage"],
    "LOW_CATEGORIES": ["Printer", "General", "Info", "Other", "Cosmetic"]
}

AI_RETRY_ATTEMPTS = 3
AI_RETRY_DELAY = 1
AI_TIMEOUT = 30