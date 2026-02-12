import json
import asyncio
from typing import Dict
from config import AI_MODEL, AI_TEMPERATURE, AI_MAX_TOKENS, AI_RETRY_ATTEMPTS, AI_RETRY_DELAY


class AIService:

    def __init__(self, api_key: str = ""):
        self.api_key = api_key
        self.genai = None
        self.is_available = False
        
        if api_key:
            try:
                import google.generativeai as genai
                genai.configure(api_key=api_key)
                self.genai = genai
                self.is_available = True
                print("✓ Gemini AI initialized")
            except Exception as e:
                print(f"WARNING: Gemini AI init failed: {e}")
                self.is_available = False
        else:
            print("WARNING: No GOOGLE_API_KEY provided")

    async def classify_issue(self, issue_text: str, department: str = "General") -> Dict:
        if not self.is_available or not self.api_key:
            return self._get_fallback_response()

        system_prompt = """You are an expert IT support specialist.
Classify the issue, assess priority, and provide a solution.
Respond ONLY with valid JSON.

Categories: VPN, Network, Hardware, Software, Password, Email, Printer, Security, Storage, Performance, Other

Priority:
- HIGH: Blocks work (no internet, can't login, VPN down)
- MEDIUM: Affects productivity 
- LOW: Minor inconvenience
"""

        prompt = f"""{system_prompt}

ISSUE: "{issue_text}"
DEPARTMENT: {department}

Respond as JSON:
{{
    "category": "VPN|Network|Hardware|Software|Password|Email|Printer|Security|Storage|Performance|Other",
    "priority": "HIGH|MEDIUM|LOW",
    "solution": "2-3 sentence solution",
    "confidence": 0.0-1.0
}}"""

        for attempt in range(AI_RETRY_ATTEMPTS):
            try:
                response = await asyncio.to_thread(
                    self._call_gemini,
                    prompt
                )
                
                result = self._parse_ai_response(response)
                if result:
                    return result
                
            except Exception as e:
                print(f"AI attempt {attempt + 1} failed: {e}")
                if attempt < AI_RETRY_ATTEMPTS - 1:
                    await asyncio.sleep(AI_RETRY_DELAY)
                continue

        return self._get_fallback_response()

    def _call_gemini(self, prompt: str) -> str:
        try:
            model = self.genai.GenerativeModel(
                model_name=AI_MODEL,
                generation_config={
                    "temperature": AI_TEMPERATURE,
                    "max_output_tokens": AI_MAX_TOKENS,
                }
            )
            response = model.generate_content(prompt)
            return response.text
        except Exception as e:
            raise Exception(f"Gemini call failed: {str(e)}")

    def _parse_ai_response(self, response_text: str) -> Dict:
        try:
            response_text = response_text.strip()
            
            if "```json" in response_text:
                start = response_text.index("```json") + 7
                end = response_text.index("```", start)
                json_str = response_text[start:end].strip()
            elif "```" in response_text:
                start = response_text.index("```") + 3
                end = response_text.index("```", start)
                json_str = response_text[start:end].strip()
            else:
                start = response_text.index("{")
                end = response_text.rindex("}") + 1
                json_str = response_text[start:end]
            
            result = json.loads(json_str)
            
            if result["priority"] not in ["HIGH", "MEDIUM", "LOW"]:
                result["priority"] = "MEDIUM"
            
            try:
                confidence = float(result.get("confidence", 0.7))
                result["confidence"] = max(0.0, min(1.0, confidence))
            except (ValueError, TypeError):
                result["confidence"] = 0.7
            
            if not result.get("solution"):
                result["solution"] = "Please contact IT support."
            
            return result
            
        except Exception as e:
            print(f"Parse error: {e}")
            return None

    @staticmethod
    def _get_fallback_response() -> Dict:
        return {
            "category": "Other",
            "priority": "MEDIUM",
            "solution": "Our AI couldn't classify your issue. Our support team will review it and assist you.",
            "confidence": 0.0
        }