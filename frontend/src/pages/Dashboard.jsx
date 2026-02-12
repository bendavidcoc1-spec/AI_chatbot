import { useState } from "react";
import api from "../services/api";
import VoiceInput from "../components/VoiceInput";
import "./Dashboard.css";

export default function Dashboard({ user, onLogout }) {
  const [step, setStep] = useState(1);
  const [issue, setIssue] = useState("");
  const [inputMode, setInputMode] = useState("text");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [fixData, setFixData] = useState(null);
  const [charCount, setCharCount] = useState(0);
  const [resolved, setResolved] = useState(null);
  const [feedback, setFeedback] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [ticketData, setTicketData] = useState(null);

  // ---------------- SUBMIT ISSUE ----------------
  const handleSubmitIssue = async (e) => {
    if (e) e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const response = await api.submitIssue(user.employee_id, issue);
      setFixData(response.data);
      setStep(2);
    } catch (err) {
      setError(err.response?.data?.detail || "Failed to submit issue");
    } finally {
      setLoading(false);
    }
  };

  const handleVoiceTranscript = (transcript) => {
    setIssue(transcript);
    setCharCount(transcript.length);
  };

  // ---------------- RESOLUTION SUBMIT ----------------
  const handleResolution = async () => {
    setError("");
    setLoading(true);

    try {
      if (resolved === null) {
        setError("Please select an option");
        setLoading(false);
        return;
      }

      const timeoutPromise = new Promise((_, reject) =>
        setTimeout(() => reject(new Error("Request timeout")), 30000)
      );

      const apiPromise = api.checkResolution({
        employee_id: user.employee_id,
        issue_description: issue,
        category: fixData?.category || "Other",
        fix_id: fixData?.fix_id || null,
        was_resolved: resolved,
        feedback: feedback || null,
      });

      const response = await Promise.race([apiPromise, timeoutPromise]);

      setTicketData(response.data);
      setSubmitted(true);
      setStep(4);
    } catch (err) {
      if (err.message === "Request timeout") {
        setError("Request took too long. Please try again.");
      } else {
        setError(err.response?.data?.detail || err.message || "Failed to submit");
      }
    } finally {
      setLoading(false);
    }
  };

  const resetFlow = () => {
    setStep(1);
    setIssue("");
    setInputMode("text");
    setCharCount(0);
    setFixData(null);
    setResolved(null);
    setFeedback("");
    setSubmitted(false);
    setTicketData(null);
    setError("");
  };

  return (
    <div className="dashboard">
      <div className="dashboard-container">

        {/* WELCOME */}
        <div className="welcome-card">
          <h1>👋 Welcome, {user.employee_name}</h1>
          <p className="department">📍 {user.department}</p>
        </div>

        {/* PROGRESS */}
        <div className="progress-indicator">
          {[1, 2, 3, 4].map((s) => (
            <div key={s} className={`progress-item ${step >= s ? "active" : ""}`}>
              <div className="progress-number">{s}</div>
              <span>{s === 1 ? "Issue" : s === 2 ? "Solution" : s === 3 ? "Check" : "Done"}</span>
            </div>
          ))}
        </div>

        {/* STEP 1 */}
        {step === 1 && !submitted && (
          <div className="step-card">
            <h2>Describe Your Issue</h2>

            <div className="employee-info">
              <p><strong>Employee:</strong> {user.employee_name} ({user.employee_id})</p>
              <p><strong>Department:</strong> {user.department}</p>
            </div>

            {/* MODE SWITCH */}
            <div className="input-mode-selector">
              <button
                className={`mode-btn ${inputMode === "text" ? "active" : ""}`}
                onClick={() => setInputMode("text")}
                disabled={loading}
              >
                Type
              </button>

              <button
                className={`mode-btn ${inputMode === "voice" ? "active" : ""}`}
                onClick={() => setInputMode("voice")}
                disabled={loading}
              >
                Voice
              </button>
            </div>

            {/* TEXT INPUT */}
            {inputMode === "text" && (
              <form onSubmit={handleSubmitIssue} className="issue-form">
                <textarea
                  placeholder="Describe your issue..."
                  value={issue}
                  onChange={(e) => {
                    setIssue(e.target.value);
                    setCharCount(e.target.value.length);
                  }}
                  disabled={loading}
                  rows="8"
                  required
                />

                <div className="form-actions">
                  <button type="button" onClick={onLogout} className="btn btn-secondary">
                    Back
                  </button>

                  <button
                    type="submit"
                    disabled={loading || charCount < 10}
                    className="btn btn-primary"
                  >
                    {loading ? "Analyzing..." : "Submit"}
                  </button>
                </div>
              </form>
            )}

            {/* VOICE INPUT */}
            {inputMode === "voice" && (
              <div className="voice-input-wrapper">
                <VoiceInput
                  onTranscriptChange={handleVoiceTranscript}
                  onFinish={handleVoiceTranscript}
                  disabled={loading}
                />

                {issue && (
                  <form onSubmit={handleSubmitIssue} className="issue-form">
                    <div className="voice-transcript-display">{issue}</div>

                    <div className="form-actions">
                      <button
                        type="button"
                        onClick={() => {
                          setIssue("");
                          setCharCount(0);
                        }}
                        className="btn btn-secondary"
                      >
                        Record Again
                      </button>

                      <button type="submit" className="btn btn-primary">
                        {loading ? "Analyzing..." : "Submit"}
                      </button>
                    </div>
                  </form>
                )}
              </div>
            )}
          </div>
        )}

        {/* STEP 2 */}
        {step === 2 && !submitted && fixData && (
          <div className="step-card">
            <h2>Suggested Solution</h2>

            {fixData?.found ? (
              <>
                <p><strong>Category:</strong> {fixData.category}</p>
                <p><strong>Priority:</strong> {fixData.priority}</p>

                <div className="solution-text">
                  {fixData.solution.split("\n").map((line, i) => (
                    <p key={i}>{line}</p>
                  ))}
                </div>
              </>
            ) : (
              <p>No standard solution found. Support will review.</p>
            )}

            <div className="form-actions">
              <button onClick={() => setStep(1)} className="btn btn-secondary">Back</button>
              <button onClick={() => setStep(3)} className="btn btn-primary">Continue</button>
            </div>
          </div>
        )}

        {/* STEP 3 */}
        {step === 3 && !submitted && (
          <div className="step-card">
            <h2>Did this resolve your issue?</h2>

            <div className="verification-options">
              <button
                className={`verification-btn ${resolved === true ? "selected success" : ""}`}
                onClick={() => setResolved(true)}
                disabled={loading}
              >
                Yes Resolved
              </button>

              <button
                className={`verification-btn ${resolved === false ? "selected error" : ""}`}
                onClick={() => setResolved(false)}
                disabled={loading}
              >
                Not Resolved
              </button>
            </div>

            {resolved === false && (
              <textarea
                placeholder="Additional info..."
                value={feedback}
                onChange={(e) => setFeedback(e.target.value)}
                disabled={loading}
              />
            )}

            {error && <div className="error-box">{error}</div>}

            <div className="form-actions">
              <button
                onClick={() => {
                  setStep(2);
                  setResolved(null);
                  setFeedback("");
                  setError("");
                }}
                className="btn btn-secondary"
              >
                Back
              </button>

              <button
                onClick={handleResolution}
                disabled={loading || resolved === null}
                className="btn btn-primary"
              >
                {loading ? "Submitting..." : "Submit"}
              </button>
            </div>
          </div>
        )}

        {/* STEP 4 SUCCESS */}
        {submitted && (
          <div className="step-card success-card">
            <h2>Ticket Created Successfully 🎉</h2>

            {ticketData?.ticket_id && (
              <p><strong>Ticket ID:</strong> {ticketData.ticket_id}</p>
            )}

            <button onClick={resetFlow} className="btn btn-primary">
              Submit Another Issue
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
