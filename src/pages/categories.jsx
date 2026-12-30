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

const icons = ["💬", "🎮", "🤡", "🙅", "😴", "⭐", "📋", "🤝"];

const deadline = new Date("2027-01-01T00:00:00+02:00");

function Categories() {
  const [contestants, setContestants] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState(0);
  const [votedCategories, setVotedCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [voting, setVoting] = useState(false);
  const [message, setMessage] = useState("");
  const [finished, setFinished] = useState(
    Date.now() >= deadline.getTime()
  );

  useEffect(() => {
    async function fetchContestants() {
      const { data, error } = await supabase
        .from("public_contestants")
        .select("id, name, category, image")
        .order("id", { ascending: true });

      if (error) {
        console.error(error);
        setMessage("حدث خطأ أثناء تحميل المرشحين.");
      } else {
        setContestants(data || []);
      }

      setLoading(false);
    }

    fetchContestants();
  }, []);

  useEffect(() => {
    const timer = setInterval(() => {
      setFinished(Date.now() >= deadline.getTime());
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  const filteredContestants = contestants.filter(
    (person) => person.category === categories[selectedCategory]
  );

  async function handleVote(id) {
    if (finished) {
      setMessage("انتهى وقت التصويت.");
      return;
    }

    if (votedCategories.includes(selectedCategory) || voting) return;

    setVoting(true);
    setMessage("");

    const { error } = await supabase.rpc("vote_for_contestant", {
      contestant_id: id,
    });

    if (error) {
      console.error(error);
      setMessage("تعذّر تسجيل صوتك، حاول مرة أخرى.");
    } else {
      setVotedCategories((prev) => [...prev, selectedCategory]);
      setMessage("✨ تم تسجيل صوتك بنجاح!");
    }

    setVoting(false);
  }

  return (
    <main className="categories-page" dir="rtl">
      <section className="section">

        <div className="categories-heading">
          <span className="categories-eyebrow">
            ✦ THE 4FUN COMMUNITY ✦
          </span>

          <h1 className="section-title">فئات الجوائز</h1>

          <p className="section-subtitle">
            اختر فئتك المفضلة وصوّت لمن يستحق الفوز
          </p>
        </div>

        <div className="categories-tabs">
          {categories.map((category, index) => (
            <button
              key={category}
              className={`category-tab ${
                selectedCategory === index ? "active" : ""
              } ${
                votedCategories.includes(index) ? "category-voted" : ""
              }`}
              onClick={() => {
                setSelectedCategory(index);
                setMessage("");
              }}
            >
              <span className="category-icon">{icons[index]}</span>
              <span>{category}</span>

              {votedCategories.includes(index) && (
                <span className="category-check">✓</span>
              )}
            </button>
          ))}
        </div>

        <div className="contestants-heading">
          <div>
            <span className="categories-eyebrow">NOMINEES</span>
            <h2>
              {icons[selectedCategory]} {categories[selectedCategory]}
            </h2>
          </div>

          <span className="nominees-count">
            {filteredContestants.length} مرشح
          </span>
        </div>

        {finished && (
          <div className="vote-notice">
            انتهى التصويت، شكرًا لمشاركتك.
          </div>
        )}

        {message && (
          <div className="vote-notice">
            {message}
          </div>
        )}

        {loading ? (
          <div className="categories-empty">
            <span>✦</span>
            <h3>جاري تحميل المرشحين...</h3>
          </div>
        ) : filteredContestants.length === 0 ? (
          <div className="categories-empty">
            <span>🏆</span>
            <h3>لا يوجد مرشحون حاليًا</h3>
            <p>لم تتم إضافة مرشحين لهذه الفئة بعد.</p>
          </div>
        ) : (
          <div className="contestants-grid">
            {filteredContestants.map((person) => {
              const alreadyVoted =
                votedCategories.includes(selectedCategory);

              return (
                <article
                  className={`contestant-card ${
                    alreadyVoted ? "contestant-voted" : ""
                  }`}
                  key={person.id}
                >
                  <div className="contestant-photo-wrap">
                    {person.image ? (
                      <img
                        src={person.image}
                        alt={person.name}
                        className="contestant-image"
                        loading="lazy"
                        decoding="async"
                        onError={(e) => {
                          e.currentTarget.style.display = "none";
                          e.currentTarget.nextElementSibling.style.display = "flex";
                        }}
                      />
                    ) : null}

                    <div
                      className="contestant-placeholder"
                      style={{
                        display: person.image ? "none" : "flex"
                      }}
                    >
                      👤
                    </div>

                    <span className="nominee-crown">✦</span>
                  </div>

                  <div className="contestant-info">
                    <span className="contestant-label">
                      4FUN NOMINEE
                    </span>

                    <h3>{person.name}</h3>

                    <button
                      className={`vote-button ${
                        alreadyVoted ? "voted-button" : ""
                      }`}
                      disabled={alreadyVoted || finished || voting}
                      onClick={() => handleVote(person.id)}
                    >
                      {alreadyVoted
                        ? "✓ تم التصويت"
                        : voting
                        ? "جاري التصويت..."
                        : "صوّت الآن"}
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </main>
  );
}

export default Categories;