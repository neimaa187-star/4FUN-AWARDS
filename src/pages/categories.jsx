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

const STORAGE_KEY = "4fun_voted_categories";
const VOTER_KEY = "4fun_voter_id";
const CHOICES_KEY = "4fun_vote_choices";

// تنظيف أسماء الفئات قبل المقارنة
function normalizeCategory(value) {
  return String(value || "")
    .replace(/[\u200B-\u200D\uFEFF]/g, "")
    .replace(/\u00A0/g, " ")
    .trim()
    .replace(/\s+/g, " ");
}

function getVoterId() {
  let voterId = localStorage.getItem(VOTER_KEY);

  if (!voterId) {
    voterId = crypto.randomUUID();
    localStorage.setItem(VOTER_KEY, voterId);
  }

  return voterId;
}

function getSavedVotes() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved ? JSON.parse(saved) : [];
  } catch {
    return [];
  }
}

function getSavedChoices() {
  try {
    const saved = localStorage.getItem(CHOICES_KEY);
    return saved ? JSON.parse(saved) : {};
  } catch {
    return {};
  }
}

function Categories() {
  const [contestants, setContestants] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState(0);
  const [votedCategories, setVotedCategories] = useState(getSavedVotes);
  const [voteChoices, setVoteChoices] = useState(getSavedChoices);
  const [loading, setLoading] = useState(true);
  const [voting, setVoting] = useState(false);
  const [message, setMessage] = useState("");

  const [finished, setFinished] = useState(
    Date.now() >= deadline.getTime()
  );

  // تحميل المرشحين
  useEffect(() => {
    async function fetchContestants() {
      setLoading(true);

      const { data, error } = await supabase
        .from("public_contestants")
        .select("id, name, category, image")
        .order("id", { ascending: true });

      if (error) {
        console.error("Loading error:", error);
        setMessage("حدث خطأ أثناء تحميل المرشحين.");
      } else {
        console.log("Loaded contestants:", data);
        setContestants(data || []);
      }

      setLoading(false);
    }

    fetchContestants();
  }, []);

  // تحديث حالة انتهاء التصويت
  useEffect(() => {
    const timer = setInterval(() => {
      setFinished(Date.now() >= deadline.getTime());
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  // تصفية المرشحين مع تنظيف اسم الفئة
  const filteredContestants = contestants.filter(
    (person) =>
      normalizeCategory(person.category) ===
      normalizeCategory(categories[selectedCategory])
  );

  const alreadyVoted = votedCategories.includes(selectedCategory);

  // تسجيل التصويت
  async function handleVote(person) {
    if (Date.now() >= deadline.getTime()) {
      setFinished(true);
      setMessage("🔒 انتهى التصويت رسميًا!");
      return;
    }

    if (alreadyVoted || voting) return;

    const voterName = (
      localStorage.getItem("4fun_visitor_name") || ""
    ).trim();

    if (voterName.length < 2) {
      setMessage("تعذّر العثور على اسم الدخول. أعد تسجيل الدخول.");
      return;
    }

    setVoting(true);
    setMessage("");

    try {
      const voterId = getVoterId();

      const { error } = await supabase.rpc(
        "vote_for_contestant",
        {
          contestant_id: person.id,
          voter_id: voterId,
          voter_name: voterName,
        }
      );

      if (error) {
        console.error("Voting error:", error);

        const errorText = (
          `${error.message || ""} ${error.details || ""} ${error.hint || ""}`
        ).toLowerCase();

        if (
          errorText.includes("already voted") ||
          errorText.includes("already") ||
          errorText.includes("duplicate key") ||
          errorText.includes("unique constraint")
        ) {
          const updated = [
            ...new Set([...getSavedVotes(), selectedCategory]),
          ];

          localStorage.setItem(
            STORAGE_KEY,
            JSON.stringify(updated)
          );

          setVotedCategories(updated);
          setMessage("🔒 سبق لك التصويت في هذه الفئة!");
        } else if (errorText.includes("voting has ended")) {
          setFinished(true);
          setMessage("🔒 انتهى التصويت رسميًا!");
        } else {
          setMessage(
            `تعذّر تسجيل صوتك: ${error.message || "خطأ غير معروف"}`
          );
        }

        return;
      }

      const updatedCategories = [
        ...new Set([...getSavedVotes(), selectedCategory]),
      ];

      const updatedChoices = {
        ...getSavedChoices(),
        [selectedCategory]: {
          id: person.id,
          name: person.name,
        },
      };

      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify(updatedCategories)
      );

      localStorage.setItem(
        CHOICES_KEY,
        JSON.stringify(updatedChoices)
      );

      setVotedCategories(updatedCategories);
      setVoteChoices(updatedChoices);

      setMessage("✨ تم تسجيل صوتك بنجاح!");

    } catch (error) {
      console.error("Unexpected voting error:", error);
      setMessage("حدث خطأ غير متوقع، حاول مرة أخرى.");
    } finally {
      setVoting(false);
    }
  }

  const myChoice = voteChoices[selectedCategory];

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
                votedCategories.includes(index)
                  ? "category-voted"
                  : ""
              }`}
              onClick={() => {
                setSelectedCategory(index);
                setMessage("");
              }}
            >
              <span className="category-icon">
                {icons[index]}
              </span>

              <span>{category}</span>

              {votedCategories.includes(index) && (
                <span className="category-check">✓</span>
              )}
            </button>
          ))}
        </div>

        <div className="contestants-heading">
          <div>
            <span className="categories-eyebrow">
              NOMINEES
            </span>

            <h2>
              {icons[selectedCategory]} {categories[selectedCategory]}
            </h2>
          </div>

          <span className="nominees-count">
            {filteredContestants.length} مرشح
          </span>
        </div>

        {finished ? (
          <div className="vote-notice">
            🔒 انتهى التصويت رسميًا!
            <br />
            شكرًا لجميع المشاركين في جوائز 4FUN 🏆
          </div>
        ) : alreadyVoted ? (
          <div className="vote-notice">
            🔒 سبق لك التصويت في هذه الفئة!

            {myChoice ? (
              <>
                <br />
                اختيارك كان: <strong>{myChoice.name}</strong> 🏆
              </>
            ) : (
              <>
                <br />
                لا يمكن استرجاع اسم اختيارك السابق من هذا الجهاز.
              </>
            )}
          </div>
        ) : null}

        {message && !alreadyVoted && !finished && (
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
            {filteredContestants.map((person) => (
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

                        if (e.currentTarget.nextElementSibling) {
                          e.currentTarget.nextElementSibling.style.display =
                            "flex";
                        }
                      }}
                    />
                  ) : null}

                  <div
                    className="contestant-placeholder"
                    style={{
                      display: person.image ? "none" : "flex",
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
                      alreadyVoted || finished ? "voted-button" : ""
                    }`}
                    disabled={
                      alreadyVoted || finished || voting
                    }
                    onClick={() => handleVote(person)}
                  >
                    {finished
                      ? "🔒 انتهى التصويت"
                      : alreadyVoted
                      ? "🔒 سبق التصويت"
                      : voting
                      ? "جاري التصويت..."
                      : "صوّت الآن"}
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}

export default Categories;