import { useState } from "react";
import api from "../services/api";

export default function StepIssue({ employee, onSubmit, onBack }) {
  const [issueDescription, setIssueDescription] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [characterCount, setCharacterCount] = useState(0);

  const handleDescriptionChange = (e) => {
    const text = e.target.value;
    setIssueDescription(text);
    setCharacterCount(text.length);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const response = await api.submitIssue({
        employee_id: employee.employee_id,
        issue_description: issueDescription,
      });

      onSubmit({
        employee_id: employee.employee_id,
        issue_description: issueDescription,
        fix: response.data,
      });
    } catch (err) {
      setError(`Error: ${err.response?.data?.detail || err.message}`);
      setLoading(false);
    }
  };

  const isValid = characterCount >= 10 && characterCount <= 5000;

  return (
    <div className="step-container step-issue">
      <div className="step-card">
        <h2>Step 2: Describe Your Issue</h2>

        <div className="employee-info">
          <p>
            <strong>Employee:</strong> {employee.employee_name} ({employee.employee_id})
          </p>
          <p>
            <strong>Department:</strong> {employee.department}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="form">
          <div className="form-group">
            <label htmlFor="issueDescription">
              Issue Description:
              <span className="char-count">{characterCount}/5000</span>
            </label>
            <textarea
              id="issueDescription"
              placeholder="Describe the issue you're experiencing. Be as detailed as possible..."
              value={issueDescription}
              onChange={handleDescriptionChange}
              disabled={loading}
              rows="8"
              required
            ></textarea>
            <small>
              {characterCount < 10
                ? `Need at least ${10 - characterCount} more characters`
                : "✓ Description is ready to submit"}
            </small>
          </div>

          <div className="form-actions">
            <button type="button" onClick={onBack} disabled={loading} className="btn btn-secondary">
              Back
            </button>
            <button type="submit" disabled={loading || !isValid} className="btn btn-primary">
              {loading ? "Analyzing..." : "Submit & Get Solution"}
            </button>
          </div>
        </form>

        {error && <div className="alert alert-error">{error}</div>}
      </div>
    </div>
  );
}