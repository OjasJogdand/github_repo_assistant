export default function HeroSection({ onGetStarted }) {
  return (
    <main className="landing-page">
      <header className="topbar">
        <div className="brand-mark">G</div>
        <div className="brand-text">
          <strong>GitHub Repository AI Assistant</strong>
        </div>
      </header>

      <section className="hero-card">
        <div className="hero-pill">AI-Powered Repository Analysis</div>
        <h1>
          Chat with your GitHub repositories
          <span>intelligently.</span>
        </h1>
        <p>
          Paste a public repository, ask questions in plain English, and get accurate answers powered by RAG.
        </p>
        <div className="hero-actions">
          <button className="primary-button" type="button" onClick={onGetStarted}>
            Get Started
          </button>
        </div>
      </section>
    </main>
  );
}