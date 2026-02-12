import { useState, useEffect } from "react";
import "./App.css";
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import Admin from "./pages/Admin";
import Header from "./components/Header";

export default function App() {
  const [user, setUser] = useState(null);
  const [page, setPage] = useState("home");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const savedUser = localStorage.getItem("user");
    if (savedUser) {
      try {
        setUser(JSON.parse(savedUser));
        setPage("dashboard");
      } catch (e) {
        setUser(null);
      }
    }
    setLoading(false);
  }, []);

  const handleLogin = (userData) => {
    setUser(userData);
    localStorage.setItem("user", JSON.stringify(userData));
    setPage("dashboard");
  };

  const handleLogout = () => {
    setUser(null);
    localStorage.removeItem("user");
    setPage("home");
  };

  if (loading) {
    return <div className="loader-container"><div className="loader"></div></div>;
  }

  return (
    <div className="app">
      <Header 
        user={user} 
        onLogout={handleLogout}
        onAdminClick={() => setPage("admin")}
        onLogoClick={() => {
          if (user) setPage("dashboard");
          else setPage("home");
        }}
      />

      {page === "home" && <Login onLogin={handleLogin} />}
      {page === "dashboard" && user && (
        <Dashboard user={user} onLogout={handleLogout} />
      )}
      {page === "admin" && <Admin onLogout={() => setPage("home")} />}
    </div>
  );
}