import Nominations from "../Nominations";
import "../App.css";

function Home({ visitorName }) {
  return (
    <div className="home-page" dir="rtl">

      <section className="hero">
        <div className="hero-content">
          <span className="hero-subtitle">
            ✦ THE 4FUN COMMUNITY ✦
          </span>

          <h1>
            4FUN <span>AWARDS</span>
          </h1>

          <p>
            أهلاً {visitorName || "بك"} في حفل جوائز 4FUN
          </p>

          <p>
            صوّت لمفضليك وشاركنا اختيار الأفضل في مجتمعنا.
          </p>

          <a href="#categories" className="home-cta">
            ابدأ التصويت
          </a>
        </div>
      </section>

      <section className="home-explore">
        <div className="home-section-heading">
          <span className="categories-eyebrow">
            DISCOVER 4FUN
          </span>
          <h2>استكشف الجوائز</h2>
          <p>كل ما تحتاجه لمتابعة حفل جوائز 4FUN</p>
        </div>

        <div className="categories-grid">

          <a href="#categories" className="home-feature-card">
            <span className="home-feature-icon">🏆</span>
            <h3>Categories</h3>
            <p>اكتشف الفئات وصوّت لمرشحيك.</p>
            <span className="home-feature-link">استكشف الفئات ←</span>
          </a>

          <a href="#countdown" className="home-feature-card">
            <span className="home-feature-icon">⏳</span>
            <h3>Countdown</h3>
            <p>تابع الوقت المتبقي لانتهاء التصويت.</p>
            <span className="home-feature-link">شاهد العد التنازلي ←</span>
          </a>

          <a href="#results" className="home-feature-card">
            <span className="home-feature-icon">👑</span>
            <h3>Results</h3>
            <p>اكتشف الفائزين بالجوائز.</p>
            <span className="home-feature-link">شاهد النتائج ←</span>
          </a>

        </div>
      </section>

      <section className="home-nominations">
        <div className="home-section-heading">
          <span className="categories-eyebrow">
            YOUR VOICE MATTERS
          </span>
          <h2>Nominations</h2>
          <p>رشّح الأشخاص الذين يستحقون التواجد في الجوائز.</p>
        </div>

        <Nominations />
      </section>

    </div>
  );
}

export default Home;