import { useState } from "react";
import "./Header.css";

export default function Header({ user, onLogout, onAdminClick, onLogoClick }) {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <header className="header">
      <div className="header-container">
        <div className="logo" onClick={onLogoClick} style={{ cursor: "pointer" }}>
          <i className="fas fa-robot"></i>
          <span>Support AI</span>
        </div>

        <nav className="nav">
          {!user ? (
            <button className="btn-admin" onClick={onAdminClick}>
              <i className="fas fa-lock"></i> Admin
            </button>
          ) : (
            <div className="user-section">
              <span className="user-name">{user.employee_name}</span>
              <button className="btn-logout" onClick={onLogout}>
                <i className="fas fa-sign-out-alt"></i> Logout
              </button>
            </div>
          )}
        </nav>

        <div className="menu-toggle" onClick={() => setMenuOpen(!menuOpen)}>
          <i className="fas fa-bars"></i>
        </div>

        {menuOpen && (
          <div className="mobile-menu">
            {!user ? (
              <button className="btn-admin-mobile" onClick={() => { onAdminClick(); setMenuOpen(false); }}>
                <i className="fas fa-lock"></i> Admin
              </button>
            ) : (
              <button className="btn-logout-mobile" onClick={() => { onLogout(); setMenuOpen(false); }}>
                <i className="fas fa-sign-out-alt"></i> Logout
              </button>
            )}
          </div>
        )}
      </div>
    </header>
  );
}