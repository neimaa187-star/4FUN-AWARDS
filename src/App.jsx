import { useState } from "react";
import { BrowserRouter, useLocation } from "react-router-dom";

import Home from "./pages/home";
import Categories from "./pages/categories";
import Countdown from "./pages/countdown";
import Results from "./pages/Results";
import Admin from "./pages/Admin";

import "./App.css";

function AppContent() {
  const location = useLocation();

  const [visitorName, setVisitorName] = useState(
    localStorage.getItem("4fun_visitor_name") || ""
  );

  const [nameInput, setNameInput] = useState("");

  // صفحة الإدارة
  if (location.pathname === "/admin") {
    return <Admin />;
  }

  function enterWebsite(e) {
    e.preventDefault();

    const name = nameInput.trim();

    if (name.length < 2) return;

    localStorage.setItem("4fun_visitor_name", name);
    setVisitorName(name);
  }

  if (!visitorName) {
    return (
      <div className="name-entry" dir="rtl">
        <form onSubmit={enterWebsite}>
          <span>✦ 4FUN AWARDS ✦</span>
          <h1>أهلاً بك!</h1>
          <p>اكتب اسمك للدخول إلى عالم 4FUN Awards</p>

          <input
            type="text"
            placeholder="اكتب اسمك هنا"
            value={nameInput}
            onChange={(e) => setNameInput(e.target.value)}
            minLength={2}
            maxLength={40}
            required
          />

          <button type="submit">دخول الموقع ←</button>
        </form>
      </div>
    );
  }

  return (
    <div className="app">
      <nav className="navbar">
        <a href="#home" className="logo">
          4FUN<span>VOTE</span>
        </a>

        <div className="nav-links">
          <a href="#home">Home</a>
          <a href="#categories">Categories</a>
          <a href="#countdown">Countdown</a>
          <a href="#results">Results</a>
        </div>

        <span className="login-btn">LIVE VOTING</span>
      </nav>

      <main>
        <section id="home">
          <Home visitorName={visitorName} />
        </section>

        <section id="categories">
          <Categories />
        </section>

        <section id="countdown">
          <Countdown />
        </section>

        <section id="results">
          <Results />
        </section>
      </main>

      <footer>
        <div className="logo">
          4FUN<span>VOTE</span>
        </div>

        <p>© 2026 4FUN VOTE. All rights reserved.</p>
      </footer>
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AppContent />
    </BrowserRouter>
  );
}