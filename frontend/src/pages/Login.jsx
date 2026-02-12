import { useState } from "react";
import api from "../services/api";
import "./Login.css";

export default function Login({ onLogin }) {
  const [employeeId, setEmployeeId] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleLogin = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const response = await api.login(employeeId);
      if (response.data.success) {
        onLogin(response.data);
      } else {
        setError(response.data.message);
      }
    } catch (err) {
      setError("Login failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-page">
      <div className="login-container">
        <div className="login-card">
          <div className="login-header">
            <div className="login-icon">
              <i className="fas fa-user-circle"></i>
            </div>
            <h1>Welcome</h1>
            <p>Employee Support Portal</p>
          </div>

          <form onSubmit={handleLogin} className="login-form">
            <div className="form-group">
              <label htmlFor="employeeId">
                <i className="fas fa-id-badge"></i> Employee ID
              </label>
              <input
                type="text"
                id="employeeId"
                placeholder="e.g., EMP001"
                value={employeeId}
                onChange={(e) => setEmployeeId(e.target.value.toUpperCase())}
                disabled={loading}
                maxLength="10"
                required
              />
            </div>

            <button type="submit" disabled={loading} className="btn-login">
              {loading ? (
                <>
                  <i className="fas fa-spinner fa-spin"></i> Logging in...
                </>
              ) : (
                <>
                  <i className="fas fa-sign-in-alt"></i> Login
                </>
              )}
            </button>
          </form>

          {error && (
            <div className="error-message">
              <i className="fas fa-exclamation-circle"></i> {error}
            </div>
          )}

          <div className="login-footer">
            <p>Don't have an account? Contact HR</p>
            <p className="format-hint">Format: EMP001-EMP999999</p>
          </div>
        </div>

        <div className="login-benefits">
          <h2>Why Use Our Support Portal?</h2>
          <div className="benefits-list">
            <div className="benefit">
              <i className="fas fa-bolt"></i>
              <span>Instant Solutions</span>
            </div>
            <div className="benefit">
              <i className="fas fa-shield-alt"></i>
              <span>Secure & Private</span>
            </div>
            <div className="benefit">
              <i className="fas fa-headset"></i>
              <span>24/7 Support</span>
            </div>
            <div className="benefit">
              <i className="fas fa-clock"></i>
              <span>Fast Resolution</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}