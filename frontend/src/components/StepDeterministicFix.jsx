import { useState, useEffect } from "react";

export default function StepDeterministicFix({
  fix,
  employee,
  issue,
  onFixReceived,
  onBack,
}) {
  const [loading, setLoading] = useState(!fix);
  const [fixData, setFixData] = useState(fix);

  useEffect(() => {
    if (fix) {
      setFixData(fix);
      setLoading(false);
    }
  }, [fix]);

  const getPriorityColor = (priority) => {
    switch (priority) {
      case "HIGH":
        return "#d32f2f";
      case "MEDIUM":
        return "#f57c00";
      case "LOW":
        return "#388e3c";
      default:
        return "#1976d2";
    }
  };

  if (loading) {
    return (
      <div className="step-container step-fix">
        <div className="step-card">
          <div className="loading-spinner">
            <div className="spinner"></div>
            <p>Analyzing your issue...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="step-container step-fix">
      <div className="step-card">
        <h2>Step 3: Suggested Solution</h2>

        {fixData?.found ? (
          <div className="fix-found">
            <div className="fix-badge success">✓ Solution Found</div>

            <div className="fix-section">
              <h3>Category</h3>
              <p className="fix-category">{fixData.category}</p>
            </div>

            <div className="fix-section">
              <h3>Priority Level</h3>
              <span
                className="priority-badge"
                style={{ backgroundColor: getPriorityColor(fixData.priority) }}
              >
                {fixData.priority}
              </span>
            </div>

            <div className="fix-section solution-section">
              <h3>Step-by-Step Solution</h3>
              <div className="solution-text">
                {fixData.solution.split("\n").map((line, idx) => (
                  <p key={idx}>{line}</p>
                ))}
              </div>
            </div>

            <div className="fix-instructions">
              <p className="info-note">
                💡 <strong>Please try the steps above first.</strong> On the next screen, let us know if your issue was resolved.
              </p>
            </div>
          </div>
        ) : (
          <div className="fix-not-found">
            <div className="fix-badge warning">⚠ No Standard Solution Available</div>

            <p className="fix-message">
              We couldn't find a standard solution for your issue. This is normal for more complex problems. Our support team will review your case and get back to you soon.
            </p>

            <div className="fix-instructions">
              <p className="info-note">
                Your issue will be escalated to a specialist who can provide personalized assistance.
              </p>
            </div>
          </div>
        )}

        <div className="form-actions">
          <button onClick={onBack} className="btn btn-secondary">
            Back
          </button>
          <button onClick={() => onFixReceived(fixData)} className="btn btn-primary">
            Continue to Verification
          </button>
        </div>
      </div>
    </div>
  );
}