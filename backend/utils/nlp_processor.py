import re
from typing import List, Dict, Set, Tuple
from textblob import TextBlob
import nltk
from nltk.corpus import stopwords
from nltk.tokenize import word_tokenize
from config import INTENT_KEYWORDS

# Download required NLTK data
try:
    nltk.data.find('tokenizers/punkt')
except LookupError:
    nltk.download('punkt', quiet=True)

try:
    nltk.data.find('corpora/stopwords')
except LookupError:
    nltk.download('stopwords', quiet=True)


class NLPProcessor:
    def __init__(self):
        self.stop_words = set(stopwords.words('english'))
        self.intent_keywords = INTENT_KEYWORDS

    def analyze_sentiment(self, text: str) -> Dict:
        
        try:
            blob = TextBlob(text)
            polarity = blob.sentiment.polarity
            
            # Polarity: -1.0 (negative) to 1.0 (positive)
            if polarity > 0.1:
                sentiment = "positive"
            elif polarity < -0.1:
                sentiment = "negative"
            else:
                sentiment = "neutral"
            
            # Determine urgency from sentiment
            subjectivity = blob.sentiment.subjectivity
            if subjectivity > 0.7 and polarity < 0:
                urgency = "high"
            elif sentiment == "negative":
                urgency = "medium"
            else:
                urgency = "low"
            
            return {
                "sentiment": sentiment,
                "score": max(0.0, min(1.0, (polarity + 1) / 2)),
                "urgency_level": urgency,
                "polarity": polarity,
                "subjectivity": subjectivity
            }
        except Exception as e:
            print(f"Sentiment analysis error: {e}")
            return {
                "sentiment": "neutral",
                "score": 0.5,
                "urgency_level": "medium",
                "polarity": 0.0,
                "subjectivity": 0.5
            }

    def detect_intents(self, text: str) -> Tuple[List[str], Dict[str, int]]:
        
        text_lower = text.lower()
        detected_intents = []
        intent_scores = {}
        
        for intent, keywords in self.intent_keywords.items():
            score = sum(1 for kw in keywords if kw in text_lower)
            if score > 0:
                detected_intents.append(intent)
                intent_scores[intent] = score
        
        # Sort by score
        detected_intents = sorted(detected_intents, 
                                 key=lambda x: intent_scores[x], 
                                 reverse=True)
        
        return detected_intents[:5], intent_scores  # Top 5 intents

    def extract_keywords(self, text: str, num_keywords: int = 10) -> List[str]:
        
        try:
            # Tokenize
            tokens = word_tokenize(text.lower())
            
            # Remove stopwords and special characters
            keywords = [
                word for word in tokens
                if word.isalnum() and word not in self.stop_words and len(word) > 3
            ]
            
            # Count frequency
            from collections import Counter
            freq = Counter(keywords)
            
            # Return top keywords
            return [word for word, _ in freq.most_common(num_keywords)]
        except Exception as e:
            print(f"Keyword extraction error: {e}")
            return []

    def get_issue_complexity(self, text: str) -> str:
        
        sentences = text.split('.')
        avg_words_per_sentence = len(text.split()) / len(sentences) if sentences else 0
        num_questions = text.count('?')
        
        if avg_words_per_sentence < 10 and num_questions == 0:
            return "simple"
        elif avg_words_per_sentence < 20:
            return "medium"
        else:
            return "complex"

    def find_similar_issues(self, text: str, known_issues: List[str]) -> List[str]:
        
        from difflib import SequenceMatcher
        
        similarities = []
        text_words = set(text.lower().split())
        
        for issue in known_issues:
            issue_words = set(issue.lower().split())
            # Calculate Jaccard similarity
            intersection = len(text_words & issue_words)
            union = len(text_words | issue_words)
            similarity = intersection / union if union > 0 else 0
            
            if similarity > 0.3:  # 30% similarity threshold
                similarities.append((issue, similarity))
        
        # Return top 3 similar issues
        return [issue for issue, _ in sorted(similarities, 
                                            key=lambda x: x[1], 
                                            reverse=True)][:3]