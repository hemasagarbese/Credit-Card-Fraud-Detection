import React, { useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Sidebar from './components/Sidebar';
import Home from './pages/Home';
import Dashboard from './pages/Dashboard';
import Analytics from './pages/Analytics';
import Settings from './pages/Settings';
import About from './pages/About';

const App = () => {

  useEffect(() => {
    let mouseX = window.innerWidth / 2;
    let mouseY = window.innerHeight / 2;
    let rafId;

    // ── 1. Track raw mouse position ────────────────────────────────────────
    const onMove = (e) => {
      mouseX = e.clientX;
      mouseY = e.clientY;

      // CSS vars for body spotlight & any CSS consumer
      document.documentElement.style.setProperty('--mx', `${e.clientX}px`);
      document.documentElement.style.setProperty('--my', `${e.clientY}px`);

      // Cursor dot follows instantly — removed

      // ── 2. 3-D Card tilt + per-card glare light ──────────────────────────
      document.querySelectorAll('.stat-card, .tilt-card').forEach((card) => {
        const rect = card.getBoundingClientRect();
        const cx   = rect.left + rect.width  / 2;
        const cy   = rect.top  + rect.height / 2;
        const dx   = (e.clientX - cx) / (rect.width  / 2);   // -1 … +1
        const dy   = (e.clientY - cy) / (rect.height / 2);   // -1 … +1
        const dist = Math.sqrt(dx * dx + dy * dy);

        if (dist < 1.6) {
          // Tilt toward cursor
          card.style.transform = `perspective(700px) rotateX(${-dy * 10}deg) rotateY(${dx * 10}deg) translateZ(10px) scale(1.02)`;
          card.style.boxShadow = `${-dx * 12}px ${-dy * 12}px 35px rgba(59,130,246,0.25), 0 4px 30px rgba(0,0,0,0.2)`;

          // Light glare: position relative to card
          const lx = ((e.clientX - rect.left) / rect.width)  * 100;
          const ly = ((e.clientY - rect.top)  / rect.height) * 100;
          card.style.setProperty('--lx', `${lx}%`);
          card.style.setProperty('--ly', `${ly}%`);
          card.dataset.lit = 'true';
        } else {
          card.style.transform = '';
          card.style.boxShadow = '';
          card.dataset.lit = '';
        }
      });


    };

    // ── 4. Smooth lagging ring via rAF — removed, spotlight only ──────────
    const animate = () => { rafId = requestAnimationFrame(animate); };

    // ── 5. Reset tilt on mouse-leave each card ────────────────────────────
    const onLeave = (e) => {
      if (e.target.classList?.contains('stat-card') || e.target.classList?.contains('tilt-card')) {
        e.target.style.transform = '';
        e.target.style.boxShadow = '';
        e.target.dataset.lit = '';
      }
    };



    window.addEventListener('mousemove', onMove);
    document.addEventListener('mouseleave', onLeave, true);
    rafId = requestAnimationFrame(animate);

    return () => {
      window.removeEventListener('mousemove', onMove);
      document.removeEventListener('mouseleave', onLeave, true);
      cancelAnimationFrame(rafId);
    };
  }, []);

  return (
    <Router>
      <div className="app-container">
        <Sidebar />
        <main className="main-content">
          <Routes>
            <Route path="/"          element={<Home />}      />
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/analytics" element={<Analytics />} />
            <Route path="/settings"  element={<Settings />}  />
            <Route path="/about"     element={<About />}     />
          </Routes>
        </main>
      </div>
    </Router>
  );
};

export default App;
