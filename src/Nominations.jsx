import { useEffect, useState } from "react";
import { supabase } from "./supabase";
import "./Nominations.css";

const categories = [
  "أفضل سوالف",
  "أفضل لعب",
  "المهرج",
  "ما تقول لا",
  "المتخاذل",
  "أكثر تواجد",
  "مديرة الجداول",
  "صفقة السنة"
];

export default function Nominations() {
  const [name, setName] = useState("");
  const [category, setCategory] = useState(categories[0]);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const [adminMode, setAdminMode] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [session, setSession] = useState(null);
  const [nominations, setNominations] = useState([]);
  const [adminMessage, setAdminMessage] = useState("");

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session);
    });

    const { data: listener } = supabase.auth.onAuthStateChange(
      (_event, session) => setSession(session)
    );

    return () => listener.subscription.unsubscribe();
  }, []);

  async function submitNomination(e) {
    e.preventDefault();
    setLoading(true);
    setMessage("");

    const { error } = await supabase
      .from("nominations")
      .insert([{ name: name.trim(), category }]);

    if (error) {
      setMessage("تعذر إرسال الترشيح. حاول مرة أخرى.");
    } else {
      setMessage("تم إرسال ترشيحك بنجاح! سيتم مراجعته قبل إضافته.");
      setName("");
    }

    setLoading(false);
  }

  async function adminLogin(e) {
    e.preventDefault();
    setAdminMessage("");

    const { error } = await supabase.auth.signInWithPassword({
      email,
      password
    });

    if (error) {
      setAdminMessage("بيانات الدخول غير صحيحة.");
    } else {
      setPassword("");
      setAdminMessage("");
    }
  }

  async function loadNominations() {
    setAdminMessage("");

    const { data, error } = await supabase
      .from("nominations")
      .select("*")
      .eq("status", "pending")
      .order("created_at", { ascending: false });

    if (error) {
      setAdminMessage("تعذر تحميل الترشيحات.");
      return;
    }

    setNominations(data || []);
  }

  useEffect(() => {
    if (session && adminMode) {
      loadNominations();
    }
  }, [session, adminMode]);

  async function handleDecision(id, decision) {
    setAdminMessage("");

    const functionName =
      decision === "approve" ? "approve_nomination" : "reject_nomination";

    const { error } = await supabase.rpc(functionName, {
      nomination_id: id
    });

    if (error) {
      setAdminMessage("تعذر تنفيذ العملية. تأكد من صلاحيات حساب الإدارة.");
      return;
    }

    setAdminMessage(
      decision === "approve"
        ? "تم قبول الترشيح وإضافته إلى الموقع."
        : "تم رفض الترشيح."
    );

    loadNominations();
  }

  async function logout() {
    await supabase.auth.signOut();
    setNominations([]);
    setAdminMessage("");
  }

  return (
    <section className="nominations-section" dir="rtl">
      <div className="nomination-heading">
        <span>4FUN AWARDS</span>
        <h2>ترشيح شخص</h2>
        <p>رشّح الشخص الذي تعتقد أنه يستحق الدخول في إحدى الفئات.</p>
      </div>

      {!adminMode && (
        <form className="nomination-form" onSubmit={submitNomination}>
          <label>اختر الفئة</label>

          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
          >
            {categories.map((item) => (
              <option key={item} value={item}>{item}</option>
            ))}
          </select>

          <label>اسم الشخص المرشّح</label>

          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="اكتب اسم الشخص هنا"
            minLength={2}
            maxLength={60}
            required
          />

          <button type="submit" disabled={loading}>
            {loading ? "جاري الإرسال..." : "إرسال الترشيح"}
          </button>

          {message && <p className="nomination-message">{message}</p>}
        </form>
      )}

      <button
        className="admin-toggle"
        onClick={() => setAdminMode(!adminMode)}
      >
        {adminMode ? "العودة للموقع" : "دخول الإدارة"}
      </button>

      {adminMode && (
        <div className="admin-panel">
          <h2>مراجعة الترشيحات</h2>

          {!session ? (
            <form className="nomination-form" onSubmit={adminLogin}>
              <label>البريد الإلكتروني</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="البريد الإلكتروني"
                required
              />

              <label>كلمة المرور</label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="كلمة المرور"
                required
              />

              <button type="submit">تسجيل الدخول</button>
              {adminMessage && <p>{adminMessage}</p>}
            </form>
          ) : (
            <>
              <button onClick={loadNominations}>تحديث الترشيحات</button>
              <button onClick={logout}>تسجيل الخروج</button>

              {adminMessage && <p className="nomination-message">{adminMessage}</p>}

              {nominations.length === 0 ? (
                <p>لا توجد ترشيحات جديدة حاليًا.</p>
              ) : (
                nominations.map((item) => (
                  <div className="nomination-item" key={item.id}>
                    <h3>{item.name}</h3>
                    <p>الفئة: {item.category}</p>

                    <div className="nomination-actions">
                      <button onClick={() => handleDecision(item.id, "approve")}>
                        قبول
                      </button>

                      <button onClick={() => handleDecision(item.id, "reject")}>
                        رفض
                      </button>
                    </div>
                  </div>
                ))
              )}
            </>
          )}
        </div>
      )}
    </section>
  );
}