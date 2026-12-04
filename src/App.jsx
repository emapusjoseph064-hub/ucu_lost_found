import { useEffect, useState } from "react";
import "./App.css";

import Login from "./pages/Login";
import Register from "./pages/Register";
import BrowseItems from "./pages/BrowseItems";
import ReportItem from "./pages/ReportItem";
import MyActivity from "./pages/MyActivity";
import AdminDashboard from "./pages/AdminDashboard";

const photos = {
  keys:
    "https://images.unsplash.com/photo-1582139329536-e7284fece509?w=700",
  bag:
    "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=700",
  phone:
    "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=700",
};

// Your three campus photos, placed in frontend/public/images/
const heroSlides = [
  "/images/campus1.jpg",
  "/images/campus2.jpeg",
  "/images/campus3.jpg",
   "/images/campus4.jpeg",
    "/images/campus5.jpg",
];

// Footer content, shown in the scrolling track
const footerItems = [
  {
    icon: "🎓",
    title: "UCU Campus Lost and Found",
    text: "Uganda Christian University",
  },
  {
    icon: "👥",
    title: "Emapus Joseph, Baluka Cathrine, Steven",
  },
  {
    icon: "☎",
    title: "UCU Student Support",
  },
  {
    slogan: "Together for a safer and more caring UCU",
  },
];

function FooterItem({ item }) {
  if (item.slogan) {
    return <p className="footer-slogan">{item.slogan}</p>;
  }

  return (
    <div className="footer-item">
      <span>{item.icon}</span>
      <div>
        <strong>{item.title}</strong>
        {item.text && <p>{item.text}</p>}
      </div>
    </div>
  );
}

function HomePage({ open }) {
  const [current, setCurrent] = useState(0);

  // Change to the next photo every 2 seconds
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrent((prev) => (prev + 1) % heroSlides.length);
    }, 2000);

    return () => clearInterval(timer);
  }, []);

  return (
    <>
      <section className="hero">
        <div className="hero-content">
          <span className="small-heading">UCU CAMPUS LOST AND FOUND</span>

          <h1>
            Lost Something?
            <br />
            <span>Found Something?</span>
          </h1>

          <p>
            UCU Campus Lost and Found helps students report missing
            belongings, find reported property and reunite items with
            their owners.
          </p>

          <div className="hero-buttons">
            <button className="search-button" onClick={() => open("browse")}>
              <span>⌕</span> Search Items
            </button>

            <button className="report-button" onClick={() => open("report")}>
              <span>▣</span> Report Item
            </button>
          </div>
        </div>

        <div className="hero-photo">
          {heroSlides.map((src, index) => (
            <img
              key={src}
              src={src}
              alt={`UCU campus ${index + 1}`}
              className={`hero-slide ${index === current ? "active" : ""}`}
            />
          ))}

          <div className="photo-dots">
            {heroSlides.map((_, index) => (
              <span
                key={index}
                className={index === current ? "active-dot" : ""}
                onClick={() => setCurrent(index)}
                style={{ cursor: "pointer" }}
              />
            ))}
          </div>
        </div>
      </section>

      <section className="how-section">
        <div className="section-heading">
          <span></span>
          <h2>How the System Works</h2>
          <span></span>
        </div>

        <div className="feature-grid">
          <article className="feature-card">
            <div className="feature-icon">⚑</div>
            <div className="feature-text">
              <h3>1. Report an Item</h3>
              <p>Report something you have lost or found on campus.</p>
              <button onClick={() => open("report")}>Learn More →</button>
            </div>
            <img src={photos.keys} alt="Keys" />
          </article>

          <article className="feature-card">
            <div className="feature-icon">⌕</div>
            <div className="feature-text">
              <h3>2. Search Listings</h3>
              <p>Find reported belongings using keywords or filters.</p>
              <button onClick={() => open("browse")}>Learn More →</button>
            </div>
            <img src={photos.bag} alt="Backpack" />
          </article>

          <article className="feature-card">
            <div className="feature-icon">✓</div>
            <div className="feature-text">
              <h3>3. Claim &amp; Recover</h3>
              <p>Submit a claim and follow the administrator's decision.</p>
              <button onClick={() => open("activity")}>Learn More →</button>
            </div>
            <img src={photos.phone} alt="Mobile phone" />
          </article>
        </div>
      </section>
    </>
  );
}

export default function App() {
  const [page, setPage] = useState("home");

  // Restore the session if the user refreshes the page
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem("user");
    return saved ? JSON.parse(saved) : null;
  });

  const goTo = (nextPage) => {
    setPage(nextPage);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  // Pages that need a login send the user to the login page first
  const open = (target) => (user ? goTo(target) : goTo("login"));

  const handleLogin = (data) => {
    localStorage.setItem("token", data.token);
    localStorage.setItem("user", JSON.stringify(data.user));
    setUser(data.user);
    goTo("browse");
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    setUser(null);
    goTo("home");
  };

  return (
    <div className="website">
      <header className="navbar">
        <div className="brand" onClick={() => goTo("home")}>
          <div className="crest">UCU</div>
          <div>
            <h2>UCU Lost &amp; Found</h2>
            <p>Find what is lost. Return what is found.</p>
          </div>
        </div>

        <nav className="nav-links">
          <button
            className={page === "home" ? "nav-active" : ""}
            onClick={() => goTo("home")}
          >
            🏠 Home
          </button>

          {user && (
            <>
              <button
                className={page === "browse" ? "nav-active" : ""}
                onClick={() => goTo("browse")}
              >
                🔍 Browse
              </button>

              <button
                className={page === "report" ? "nav-active" : ""}
                onClick={() => goTo("report")}
              >
                ▣ Report
              </button>

              <button
                className={page === "activity" ? "nav-active" : ""}
                onClick={() => goTo("activity")}
              >
                📋 My Activity
              </button>

              {user.role === "admin" && (
                <button
                  className={page === "admin" ? "nav-active" : ""}
                  onClick={() => goTo("admin")}
                >
                  ⚙ Admin
                </button>
              )}
            </>
          )}

          {user ? (
            <button className="register-nav" onClick={handleLogout}>
              Logout
            </button>
          ) : (
            <>
              <button
                className={page === "login" ? "nav-active" : ""}
                onClick={() => goTo("login")}
              >
                👤 Login
              </button>

              <button
                className="register-nav"
                onClick={() => goTo("register")}
              >
                ♟ Register
              </button>
            </>
          )}
        </nav>

        <div className="university-name">
          <div className="crest small-crest">UCU</div>
          <strong>
            Uganda Christian
            <br />
            University (UCU)
          </strong>
        </div>
      </header>

      <main>
        {page === "home" && <HomePage open={open} />}

        {page === "login" && (
          <Login
            onLogin={handleLogin}
            goToRegister={() => goTo("register")}
          />
        )}

        {page === "register" && (
          <Register goToLogin={() => goTo("login")} />
        )}

        {page === "browse" && user && <BrowseItems user={user} />}

        {page === "report" && user && (
          <ReportItem onComplete={() => goTo("activity")} />
        )}

        {page === "activity" && user && <MyActivity />}

        {page === "admin" && user?.role === "admin" && <AdminDashboard />}
      </main>

      <footer className="footer">
        <div className="footer-marquee">
          <div className="footer-track">
            {/* Rendered twice so the loop looks continuous */}
            {footerItems.map((item, index) => (
              <FooterItem key={`a-${index}`} item={item} />
            ))}
            {footerItems.map((item, index) => (
              <FooterItem key={`b-${index}`} item={item} />
            ))}
          </div>
        </div>
      </footer>
    </div>
  );
}