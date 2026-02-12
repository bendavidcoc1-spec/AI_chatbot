import { useState } from "react";
import api from "../services/api";

export default function StepValidator({ onSuccess }) {
  const [employeeId, setEmployeeId] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const handleValidate = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    setLoading(true);

    try {
      const response = await api.validateId(employeeId);

      if (response.data.valid) {
        setSuccess(`✓ ${response.data.message}`);
        setTimeout(() => {
          onSuccess({
            employee_id: employeeId,
            employee_name: response.data.data?.employee_name,
            department: response.data.data?.department,
          });
        }, 800);
      } else {
        setError(`✗ ${response.data.message}`);
      }
    } catch (err) {
      setError(`Error: ${err.response?.data?.detail || err.message}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="step-container step-validator">
      <div className="step-card">
        <h2>Step 1: Employee Verification</h2>
        <p className="step-description">
          Enter your Employee ID to get started (e.g., EMP001)
        </p>

        <form onSubmit={handleValidate} className="form">
          <div className="form-group">
            <label htmlFor="employeeId">Employee ID:</label>
            <input
              type="text"
              id="employeeId"
              placeholder="EMP001"
              value={employeeId}
              onChange={(e) => setEmployeeId(e.target.value.toUpperCase())}
              disabled={loading}
              required
              maxLength="10"
            />
          </div>

          <button type="submit" disabled={loading} className="btn btn-primary">
            {loading ? "Validating..." : "Validate ID"}
          </button>
        </form>

        {error && <div className="alert alert-error">{error}</div>}
        {success && <div className="alert alert-success">{success}</div>}
      </div>
    </div>
  );
}