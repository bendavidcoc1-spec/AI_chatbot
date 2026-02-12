class VoiceService {
  constructor() {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    
    if (!SpeechRecognition) {
      this.isSupported = false;
      console.warn("❌ Speech Recognition not supported in this browser");
      return;
    }
    
    this.isSupported = true;
    this.recognition = new SpeechRecognition();
    this.isListening = false;
    this.transcript = "";
    this.interimTranscript = "";
    
    this.setupRecognition();
    console.log("✓ Voice Service initialized");
  }

  setupRecognition() {
    if (!this.isSupported) return;

    this.recognition.language = "en-US";
    this.recognition.continuous = true;
    this.recognition.interimResults = true;
    this.recognition.maxAlternatives = 1;

    this.recognition.onresult = (event) => {
      this.interimTranscript = "";
      let isFinal = false;

      for (let i = event.resultIndex; i < event.results.length; i++) {
        const transcript = event.results[i][0].transcript;

        if (event.results[i].isFinal) {
          this.transcript += transcript + " ";
          isFinal = true;
        } else {
          this.interimTranscript += transcript;
        }
      }

      if (this.onInterimResult) {
        this.onInterimResult(this.transcript + this.interimTranscript);
      }

      if (isFinal) {
        console.log("✓ Word recognized:", this.transcript.trim());
      }
    };

    this.recognition.onerror = (event) => {
      const errorMessage = this._getErrorMessage(event.error);
      console.error(`❌ Speech recognition error: ${event.error} - ${errorMessage}`);
      if (this.onError) {
        this.onError(errorMessage);
      }
    };

    this.recognition.onend = () => {
      this.isListening = false;
      console.log("📍 Recording stopped");
      if (this.onEnd) {
        this.onEnd(this.transcript.trim());
      }
    };

    this.recognition.onstart = () => {
      console.log("🎤 Recording started");
    };
  }

  startListening(onInterimResult, onError, onEnd) {
    if (!this.isSupported) {
      const message = "Voice input not supported. Use Chrome, Edge, or Firefox.";
      if (onError) onError(message);
      console.warn(message);
      return;
    }

    this.transcript = "";
    this.interimTranscript = "";
    this.isListening = true;
    this.onInterimResult = onInterimResult;
    this.onError = onError;
    this.onEnd = onEnd;

    try {
      this.recognition.start();
      console.log("🎤 Starting voice recording...");
    } catch (e) {
      console.error("Error starting recognition:", e);
      if (onError) onError("Failed to start recording");
    }
  }

  stopListening() {
    if (this.isListening && this.recognition) {
      this.recognition.stop();
      console.log("⏹️ Stopping recording...");
    }
  }

  abortListening() {
    if (this.recognition) {
      this.recognition.abort();
      this.isListening = false;
      this.transcript = "";
      this.interimTranscript = "";
      console.log("❌ Recording cancelled");
    }
  }

  getTranscript() {
    return this.transcript.trim();
  }

  async speakText(text) {
    if (!("speechSynthesis" in window)) {
      console.warn("❌ Text-to-speech not supported");
      return;
    }

    window.speechSynthesis.cancel();

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = 0.95;
    utterance.pitch = 1.0;
    utterance.volume = 1.0;

    console.log("🔊 Speaking text...");

    return new Promise((resolve) => {
      utterance.onend = () => {
        console.log("✓ Speech complete");
        resolve();
      };
      
      utterance.onerror = (event) => {
        console.error("Speech error:", event.error);
        resolve();
      };

      window.speechSynthesis.speak(utterance);
    });
  }

  _getErrorMessage(error) {
    const errorMessages = {
      "network-error": "Network error - check your internet connection",
      "audio-capture": "Microphone access denied - check permissions",
      "no-speech": "No speech detected - try speaking again",
      "bad-grammar": "Speech not understood - try rephrasing",
      "service-not-allowed": "Voice service not allowed in this context",
    };
    
    return errorMessages[error] || `Error: ${error}`;
  }
}

const voiceService = new VoiceService();
export default voiceService;