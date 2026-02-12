import re
from typing import Set, List
from utils.sanitizers import remove_emojis


class TextProcessor:
    
    STOP_WORDS = {
        "the", "a", "an", "and", "or", "is", "are", "am", "was", "were",
        "be", "been", "being", "have", "has", "had", "do", "does", "did",
        "will", "would", "could", "should", "may", "might", "must", "can",
        "my", "your", "his", "her", "its", "in", "on", "at", "to", "for",
        "of", "with", "by", "from", "not", "it", "that", "this", "i",
        "me", "him", "her", "us", "them", "what", "which", "who", "when",
        "where", "why", "how", "just", "very", "too", "more", "less", "no"
    }

    def normalize_text(self, text: str) -> Set[str]:
        if not text:
            return set()
        
        text = remove_emojis(text)
        text = text.lower()
        text = re.sub(r"[^a-z0-9\s\-]", "", text)
        
        words = set()
        for word in text.split():
            word = word.strip("-")
            if word and word not in self.STOP_WORDS and len(word) > 2:
                words.add(word)
        
        return words

    def extract_keywords(self, text: str, num_keywords: int = 5) -> List[str]:
        if not text:
            return []
        
        words = text.lower().split()
        word_freq = {}
        
        for word in words:
            word = re.sub(r"[^a-z0-9\-]", "", word).strip("-")
            if word and word not in self.STOP_WORDS and len(word) > 2:
                word_freq[word] = word_freq.get(word, 0) + 1
        
        sorted_keywords = sorted(word_freq.items(), key=lambda x: x[1], reverse=True)
        return [word for word, _ in sorted_keywords[:num_keywords]]