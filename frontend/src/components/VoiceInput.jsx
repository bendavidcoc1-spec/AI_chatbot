import { useState, useEffect } from "react";
import voiceService from "../services/voiceService";
import "./VoiceInput.css";

export default function VoiceInput({ onTranscriptChange, onFinish, disabled }) {
  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState("");
  const [interimTranscript, setInterimTranscript] = useState("");
  const [isSupported, setIsSupported] = useState(false);
  const [error, setError] = useState("");
  const [hasRecorded, setHasRecorded] = useState(false);

  useEffect(() => {
    setIsSupported(voiceService.isSupported);
  }, []);

  const handleStartListening = () => {
    if (!voiceService.isSupported) {
      setError("Speech recognition not supported in your browser");
      return;
    }

    setError("");
    setHasRecorded(true);
    setIsListening(true);

    voiceService.startListening(
      (interim) => {
        setInterimTranscript(interim);
        onTranscriptChange(interim);
      },
      (err) => {
        setError(`Error: ${err}`);
        setIsListening(false);
      },
      (finalTranscript) => {
        setTranscript(finalTranscript);
        setIsListening(false);
        onTranscriptChange(finalTranscript);
        if (onFinish) {
          onFinish(finalTranscript);
        }
      }
    );
  };

  const handleStopListening = () => {
    voiceService.stopListening();
    setIsListening(false);
  };

  const handleAbort = () => {
    voiceService.abortListening();
    setIsListening(false);
    setTranscript("");
    setInterimTranscript("");
    setHasRecorded(false);
    setError("");
  };

  const handleClear = () => {
    setTranscript("");
    setInterimTranscript("");
    setHasRecorded(false);
    setError("");
    onTranscriptChange("");
  };

  return (
    <div className="voice-input-container">
      <div className={`voice-input-box ${isListening ? "listening" : ""}`}>
        <div className="voice-icon-wrapper">
          {isListening ? (
            <div className="listening-animation">
              <i className="fas fa-microphone"></i>
              <div className="sound-wave"></div>
              <div className="sound-wave delay-1"></div>
              <div className="sound-wave delay-2"></div>
            </div>
          ) : (
            <i className="fas fa-microphone"></i>
          )}
        </div>

        <div className="voice-status">
          {isListening ? (
            <p className="status-text listening">🎤 Listening...</p>
          ) : hasRecorded ? (
            <p className="status-text ready">✓ Recording complete</p>
          ) : (
            <p className="status-text idle">Click to start recording</p>
          )}
        </div>

        {!isSupported && (
          <p className="not-supported">
            ⚠️ Voice input not supported. Try Chrome, Edge, or Firefox.
          </p>
        )}

        {error && <p className="error-text">{error}</p>}

        {(transcript || interimTranscript) && (
          <div className="transcript-display">
            <p className="transcript-label">Your words:</p>
            <p className="transcript-text">
              {transcript || interimTranscript}
            </p>
          </div>
        )}
      </div>

      <div className="voice-controls">
        {!isListening ? (
          <button
            className="btn-voice-start"
            onClick={handleStartListening}
            disabled={disabled || !isSupported}
          >
            <i className="fas fa-circle"></i> Start Recording
          </button>
        ) : (
          <>
            <button className="btn-voice-stop" onClick={handleStopListening}>
              <i className="fas fa-stop"></i> Stop Recording
            </button>
            <button className="btn-voice-abort" onClick={handleAbort}>
              <i className="fas fa-times"></i> Cancel
            </button>
          </>
        )}

        {(transcript || interimTranscript) && !isListening && (
          <button className="btn-voice-clear" onClick={handleClear}>
            <i className="fas fa-trash"></i> Clear
          </button>
        )}
      </div>

      <div className="voice-tips">
        <p>💡 Tips for best results:</p>
        <ul>
          <li>Speak clearly and at a normal pace</li>
          <li>Minimize background noise</li>
          <li>Describe your issue in detail</li>
          <li>The text will update as you speak</li>
        </ul>
      </div>
    </div>
  );
}