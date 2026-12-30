import { useEffect, useState } from "react";
import { supabase } from "../supabase";
import "../App.css";

const categories = [
  "أفضل سوالف",
  "أفضل لعب",
  "المهرج",
  "ما تقول لا",
  "المتخاذل",
  "أكثر تواجد",
  "مديرة الجداول",
  "صفقة السنة",
];

const deadline = new Date("2027-01-01T00:00:00+02:00");

export default function Results() {
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [revealed, setRevealed] = useState(
    Date.now() >= deadline.getTime()
  );

  // إظهار النتائج تلقائياً عند انتهاء الوقت
  useEffect(() => {
    if (revealed) return;

    const remaining = deadline.getTime() - Date.now();

    const timer = setTimeout(() => {
      setRevealed(true);
    }, Math.max(remaining, 0));

    return () => clearTimeout(timer);
  }, [revealed]);

  // جلب النتائج بعد انتهاء التصويت فقط
  useEffect(() => {
    if (!revealed) return;

    let active = true;

    async function fetchResults() {
      setLoading(true);
      setError("");

      const { data, error } = await supabase.rpc("get_award_results");

      if (!active) return;

      if (error) {
        setError(error.message);
      } else {
        setResults(data || []);
      }

      setLoading(false);
    }

    fetchResults();

    return () => {
      active = false;
    };
  }, [revealed]);

  // شاشة ما قبل إعلان النتائج
  if (!revealed) {
    return (
      <section className="awards-results-locked" dir="rtl">
        <div className="locked-decoration">✦</div>

        <span className="awards-eyebrow">
          ✦ 4FUN AWARDS 2027 ✦
        </span>

        <div className="locked-trophy">🏆</div>

        <h2>
          لحظة <span>التتويج</span> اقتربت
        </h2>

        <p>
          الفائزون بجوائز 4FUN لم يتم الكشف عنهم بعد.
        </p>

        <div className="locked-line">
          <span />
          ✧
          <span />
        </div>

        <div className="locked-message">
          THE WINNERS WILL BE REVEALED SOON
        </div>

        <small>
          سيتم الكشف عن الفائزين بعد انتهاء التصويت
        </small>
      </section>
    );
  }

  return (
    <section className="awards-results" dir="rtl">

      <div className="awards-results-header">
        <span className="awards-eyebrow">
          ✦ THE 4FUN COMMUNITY ✦
        </span>

        <div className="winner-crown">♛</div>

        <h1>
          THE <span>WINNERS</span>
        </h1>

        <p>ليلة التتويج • 2027</p>

        <div className="awards-header-line">
          <span />
          ✧
          <span />
        </div>

        <div className="awards-header-subtitle">
          THE CHAMPIONS OF 4FUN AWARDS
        </div>
      </div>

      {loading && (
        <div className="awards-loading">
          <div className="gold-spinner" />
          <p>جاري الكشف عن الفائزين...</p>
        </div>
      )}

      {error && (
        <div className="awards-error">
          حدث خطأ أثناء تحميل النتائج:
          <p>{error}</p>
        </div>
      )}

      {!loading && !error && (
        <>
          <div className="awards-categories">

            {categories.map((category, index) => {
              const winners = results
                .filter((person) => person.category === category)
                .sort((a, b) => Number(a.rank) - Number(b.rank))
                .slice(0, 3);

              const first = winners.find(
                (person) => Number(person.rank) === 1
              );

              const second = winners.find(
                (person) => Number(person.rank) === 2
              );

              const third = winners.find(
                (person) => Number(person.rank) === 3
              );

              return (
                <div
                  className="awards-category-card"
                  key={category}
                  style={{ animationDelay: `${index * 0.12}s` }}
                >
                  <div className="awards-category-heading">
                    <span className="category-number">
                      CATEGORY 0{index + 1}
                    </span>

                    <h2>{category}</h2>

                    <span className="category-star">✦</span>
                  </div>

                  {!first && !second && !third ? (
                    <div className="no-winner">
                      لم يتم تسجيل فائز في هذه الفئة.
                    </div>
                  ) : (
                    <div className="winners-podium">

                      {second && (
                        <div className="winner-card second-place">
                          <div className="winner-medal">🥈</div>
                          <span className="winner-rank">SECOND PLACE</span>
                          <h3>{second.name}</h3>
                          <span className="winner-votes">
                            {second.votes} صوت
                          </span>
                        </div>
                      )}

                      {first && (
                        <div className="winner-card first-place">
                          <div className="winner-medal">🏆</div>
                          <span className="winner-rank">THE WINNER</span>
                          <h3>{first.name}</h3>
                          <span className="winner-votes">
                            {first.votes} صوت
                          </span>
                          <div className="winner-shine" />
                        </div>
                      )}

                      {third && (
                        <div className="winner-card third-place">
                          <div className="winner-medal">🥉</div>
                          <span className="winner-rank">THIRD PLACE</span>
                          <h3>{third.name}</h3>
                          <span className="winner-votes">
                            {third.votes} صوت
                          </span>
                        </div>
                      )}

                    </div>
                  )}
                </div>
              );
            })}

          </div>

          <div className="awards-final-footer">
            <span>✦</span>
            <h2>EVERY VOTE MADE A DIFFERENCE</h2>
            <p>شكرًا لكل من شارك في 4FUN AWARDS</p>
            <span className="footer-brand">4FUN AWARDS © 2027</span>
          </div>
        </>
      )}

    </section>
  );
}