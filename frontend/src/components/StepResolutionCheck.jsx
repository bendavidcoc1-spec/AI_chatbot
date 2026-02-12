import { useState } from "react";
import api from "../services/api";

export default function StepResolutionCheck({
  fix,
  employee,
  issue,
  onReset,
}) {
  const [resolved, setResolved] = useState(null);
  const [feedback, setFeedback] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [ticketData, setTicketData] = useState(null);

  const handleSubmit = async () => {
    setError("");
    setLoading(true);

    try {
      const response = await api.checkResolution({
        employee_id: employee.employee_id,
        issue_id: Math.random().toString(36).substr(2, 9),
        issue_description: issue.issue_description,
        suggested_fix_id: fix?.fix_id,
        was_resolved: resolved,
        feedback: feedback || null,
      });

      setTicketData(response.data);
      setSubmitted(true);
    } catch (err) {
      setError(`Error: ${err.response?.data?.detail || err.message}`);
    } finally {
      setLoading(false);
    }
  };

  if (submitted) {
    return (
      <div className="step-container step-verification">
        <div className="step-card">
          {resolved ? (
            <div className="success-message">
              <div className="success-icon">✓</div>
              <h2>Issue Resolved!</h2>
              <p className="success-text">{ticketData?.message}</p>
              <button onClick={onReset} className="btn btn-primary">
                Submit Another Issue
              </button>
            </div>
          ) : (
            <div className="pending-message">
              <div className="pending-icon">📋</div>
              <h2>Ticket Submitted</h2>
              <p className="pending-text">
                <strong>Ticket ID: {ticketData?.ticket_id}</strong>
              </p>
              <p className="pending-text">{ticketData?.message}</p>
              <div className="ticket-details">
                <p>
                  <strong>What's Next?</strong>
                </p>
                <ul>
                  <li>Our support team will review your issue</li>
                  <li>You'll receive an email with updates on your ticket</li>
                  <li>We aim to respond within 24 business hours</li>
                </ul>
              </div>
              <button onClick={onReset} className="btn btn-primary">
                Submit Another Issue
              </button>
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="step-container step-verification">
      <div className="step-card">
        <h2>Step 4: Did We Help?</h2>

        <p className="verification-intro">
          Please let us know if the suggested solution resolved your issue.
        </p>

        <div className="verification-options">
          <button
            className={`verification-btn ${resolved === true ? "selected success" : ""}`}
            onClick={() => setResolved(true)}
            disabled={loading}
          >
            <span className="option-icon">✓</span>
            <span className="option-text">
              <strong>Yes, Issue Resolved</strong>
              <small>The problem is fixed</small>
            </span>
          </button>

          <button
            className={`verification-btn ${resolved === false ? "selected error" : ""}`}
            onClick={() => setResolved(false)}
            disabled={loading}
          >
            <span className="option-icon">✗</span>
            <span className="option-text">
              <strong>No, Still Having Issues</strong>
              <small>I need further assistance</small>
            </span>
          </button>
        </div>

        {resolved === false && (
          <div className="feedback-section">
            <label htmlFor="feedback">Additional Information (Optional):</label>
            <textarea
              id="feedback"
              placeholder="Tell us what's still not working or provide any additional details..."
              value={feedback}
              onChange={(e) => setFeedback(e.target.value)}
              disabled={loading}
              rows="4"
            ></textarea>
            <small>This will help our support team assist you better</small>
          </div>
        )}

        {error && <div className="alert alert-error">{error}</div>}

        <div className="form-actions">
          <button
            onClick={() => {
              setResolved(null);
              setFeedback("");
            }}
            disabled={loading || resolved === null}
            className="btn btn-secondary"
          >
            Back
          </button>
          <button
            onClick={handleSubmit}
            disabled={loading || resolved === null}
            className="btn btn-primary"
          >
            {loading ? "Submitting..." : "Submit"}
          </button>
        </div>
      </div>
    </div>
  );
}