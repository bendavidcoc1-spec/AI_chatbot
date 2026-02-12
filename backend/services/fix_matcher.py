import json
from pathlib import Path
from typing import Optional, Dict, Set


class FixMatcher:

    def __init__(self, fixes_file: Path):
        self.fixes_file = fixes_file
        self.fixes: list = []
        self._load_fixes()

    def _load_fixes(self):
        try:
            if not self.fixes_file.exists():
                print(f"WARNING: Common fixes file not found: {self.fixes_file}")
                return

            with open(self.fixes_file, "r", encoding="utf-8") as f:
                data = json.load(f)
                self.fixes = data.get("fixes", [])

            print(f"✓ Loaded {len(self.fixes)} deterministic fixes")
        except Exception as e:
            print(f"ERROR loading fixes: {e}")

    def find_match(self, user_words: Set[str]) -> Optional[Dict]:
        if not user_words:
            return None

        best_match = None
        best_score = 0

        for fix in self.fixes:
            trigger_keywords = set(kw.lower() for kw in fix.get("trigger_keywords", []))
            threshold = fix.get("threshold", 1)

            if not trigger_keywords:
                continue

            intersection = user_words & trigger_keywords
            intersection_size = len(intersection)

            if intersection_size >= threshold:
                match_score = intersection_size / len(trigger_keywords)
                
                if match_score > best_score:
                    best_score = match_score
                    best_match = fix

        return best_match

    def count_fixes(self) -> int:
        return len(self.fixes)