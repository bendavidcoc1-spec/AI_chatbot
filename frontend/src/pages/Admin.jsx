import { useState } from "react";
import api from "../services/api";
import "./Admin.css";

export default function Admin({ onLogout }) {
  const [adminKey, setAdminKey] = useState("");
  const [authenticated, setAuthenticated] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [tickets, setTickets] = useState([]);
  const [filter, setFilter] = useState("all");
  const [selectedTicket, setSelectedTicket] = useState(null);
  const [updateStatus, setUpdateStatus] = useState("");
  const [updateNotes, setUpdateNotes] = useState("");

  const handleAdminLogin = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const response = await api.getAdminTickets(adminKey);
      if (response.data.success) {
        setTickets(response.data.tickets);
        setAuthenticated(true);
      } else {
        setError("Invalid admin key");
      }
    } catch (err) {
      setError("Authentication failed");
    } finally {
      setLoading(false);
    }
  };

  const loadHighPriority = async () => {
    setLoading(true);
    try {
      const response = await api.getHighPriorityTickets(adminKey);
      setTickets(response.data.tickets);
      setFilter("high");
    } catch (err) {
      setError("Failed to load tickets");
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateTicket = async (ticketId) => {
    setLoading(true);
    try {
      await api.updateTicket(ticketId, updateStatus, updateNotes, adminKey);
      
      const response = await api.getAdminTickets(adminKey);
      setTickets(response.data.tickets);
      setSelectedTicket(null);
      setUpdateStatus("");
      setUpdateNotes("");
    } catch (err) {
      setError("Failed to update ticket");
    } finally {
      setLoading(false);
    }
  };

  if (!authenticated) {
    return (
      <div className="admin-login-container">
        <div className="admin-login-card">
          <div className="admin-header">
            <i className="fas fa-shield-alt"></i>
            <h1>Admin Panel</h1>
            <p>Secure Access Required</p>
          </div>

          <form onSubmit={handleAdminLogin} className="admin-form">
            <div className="form-group">
              <label htmlFor="adminKey">
                <i className="fas fa-key"></i> Admin Key
              </label>
              <input
                type="password"
                id="adminKey"
                placeholder="Enter admin key"
                value={adminKey}
                onChange={(e) => setAdminKey(e.target.value)}
                disabled={loading}
                required
              />
            </div>

            <button type="submit" disabled={loading} className="btn-admin-login">
              {loading ? (
                <>
                  <i className="fas fa-spinner fa-spin"></i> Authenticating...
                </>
              ) : (
                <>
                  <i className="fas fa-lock-open"></i> Access Panel
                </>
              )}
            </button>
          </form>

          {error && (
            <div className="error-alert">
              <i className="fas fa-exclamation-triangle"></i> {error}
            </div>
          )}

          <button onClick={onLogout} className="btn-back">
            <i className="fas fa-arrow-left"></i> Back
          </button>
        </div>

        <div className="admin-security-info">
          <h3>🔒 Security Notice</h3>
          <p>This panel is restricted to authorized personnel only.</p>
          <p>All activities are logged and monitored.</p>
        </div>
      </div>
    );
  }

  const filteredTickets =
    filter === "high"
      ? tickets.filter((t) => t.priority === "HIGH")
      : filter === "open"
      ? tickets.filter((t) => t.status === "OPEN")
      : tickets;

  return (
    <div className="admin-dashboard">
      <div className="admin-header-section">
        <div className="admin-title">
          <i className="fas fa-chart-line"></i>
          <div>
            <h1>Support Tickets</h1>
            <p>Manage and resolve employee support issues</p>
          </div>
        </div>
        <button onClick={onLogout} className="btn-logout-admin">
          <i className="fas fa-sign-out-alt"></i> Logout
        </button>
      </div>

      <div className="admin-container">
        <div className="filter-section">
          <button
            className={`filter-btn ${filter === "all" ? "active" : ""}`}
            onClick={() => setFilter("all")}
            disabled={loading}
          >
            <i className="fas fa-list"></i>
            All Tickets
            <span className="count">{tickets.length}</span>
          </button>
          <button
            className={`filter-btn ${filter === "open" ? "active" : ""}`}
            onClick={() => setFilter("open")}
            disabled={loading}
          >
            <i className="fas fa-inbox"></i>
            Open
            <span className="count">{tickets.filter((t) => t.status === "OPEN").length}</span>
          </button>
          <button
            className={`filter-btn ${filter === "high" ? "active" : ""}`}
            onClick={loadHighPriority}
            disabled={loading}
          >
            <i className="fas fa-exclamation-circle"></i>
            High Priority
            <span className="count">{tickets.filter((t) => t.priority === "HIGH").length}</span>
          </button>
        </div>

        {error && (
          <div className="error-alert">
            <i className="fas fa-exclamation-triangle"></i> {error}
          </div>
        )}

        <div className="tickets-grid">
          {filteredTickets.length === 0 ? (
            <div className="no-tickets">
              <i className="fas fa-inbox"></i>
              <p>No tickets found</p>
            </div>
          ) : (
            filteredTickets.map((ticket) => (
              <div
                key={ticket.ticket_id}
                className={`ticket-card priority-${ticket.priority.toLowerCase()} status-${ticket.status.toLowerCase()}`}
                onClick={() => setSelectedTicket(ticket)}
              >
                <div className="ticket-header">
                  <h3>{ticket.ticket_id}</h3>
                  <span className="status-badge">{ticket.status}</span>
                </div>

                <div className="ticket-employee">
                  <strong>{ticket.employee_name}</strong>
                  <span className="employee-id">{ticket.employee_id}</span>
                </div>

                <p className="ticket-department">{ticket.department}</p>

                <p className="ticket-preview">{ticket.issue_description.substring(0, 80)}...</p>

                <div className="ticket-footer">
                  <span className={`priority-badge priority-${ticket.priority.toLowerCase()}`}>
                    {ticket.priority}
                  </span>
                  <span className="created-date">
                    {new Date(ticket.created_at).toLocaleDateString()}
                  </span>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {selectedTicket && (
        <div className="modal-overlay" onClick={() => setSelectedTicket(null)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <button className="modal-close" onClick={() => setSelectedTicket(null)}>
              <i className="fas fa-times"></i>
            </button>

            <div className="modal-header">
              <h2>{selectedTicket.ticket_id}</h2>
              <span className="status-badge">{selectedTicket.status}</span>
            </div>

            <div className="modal-body">
              <div className="info-section">
                <h4>Employee Information</h4>
                <p>
                  <strong>Name:</strong> {selectedTicket.employee_name} ({selectedTicket.employee_id})
                </p>
                <p>
                  <strong>Department:</strong> {selectedTicket.department}
                </p>
              </div>

              <div className="info-section">
                <h4>Issue Details</h4>
                <p className="issue-text">{selectedTicket.issue_description}</p>
              </div>

              {selectedTicket.user_feedback && (
                <div className="info-section">
                  <h4>User Feedback</h4>
                  <p className="feedback-text">{selectedTicket.user_feedback}</p>
                </div>
              )}

              <div className="info-section">
                <h4>Ticket Information</h4>
                <p>
                  <strong>Created:</strong> {new Date(selectedTicket.created_at).toLocaleString()}
                </p>
                <p>
                  <strong>Priority:</strong> <span className={`priority-badge priority-${selectedTicket.priority.toLowerCase()}`}>{selectedTicket.priority}</span>
                </p>
                {selectedTicket.resolved_at && (
                  <p>
                    <strong>Resolved:</strong> {new Date(selectedTicket.resolved_at).toLocaleString()}
                  </p>
                )}
              </div>

              <div className="update-section">
                <div className="form-group">
                  <label>Status</label>
                  <select
                    value={updateStatus}
                    onChange={(e) => setUpdateStatus(e.target.value)}
                    disabled={loading}
                  >
                    <option value="">Select status</option>
                    <option value="OPEN">Open</option>
                    <option value="IN_PROGRESS">In Progress</option>
                    <option value="RESOLVED">Resolved</option>
                    <option value="CLOSED">Closed</option>
                  </select>
                </div>

                <div className="form-group">
                  <label>Admin Notes</label>
                  <textarea
                    value={updateNotes}
                    onChange={(e) => setUpdateNotes(e.target.value)}
                    placeholder="Add notes..."
                    rows="3"
                    disabled={loading}
                  ></textarea>
                </div>

                <div className="modal-actions">
                  <button
                    onClick={() => setSelectedTicket(null)}
                    disabled={loading}
                    className="btn-secondary"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={() => handleUpdateTicket(selectedTicket.ticket_id)}
                    disabled={loading || !updateStatus}
                    className="btn-primary"
                  >
                    {loading ? "Updating..." : "Update Ticket"}
                  </button>
                </div>
              </div>

              {selectedTicket.admin_notes && (
                <div className="admin-notes">
                  <h4>Admin Notes</h4>
                  <p>{selectedTicket.admin_notes}</p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}  