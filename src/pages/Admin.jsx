import { useState } from "react";
import { supabase } from "../supabase";
import "../App.css";

const ADMIN_ID = "46fc6cbe-d98d-40b8-be15-395851a4d839";

export default function Admin() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [votes, setVotes] = useState([]);
  const [loading, setLoading] = useState(false);
  const [loggedIn, setLoggedIn] = useState(false);
  const [message, setMessage] = useState("");
  const [search, setSearch] = useState("");

  async function login(e) {
    e.preventDefault();
    setLoading(true);
    setMessage("");

    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) {
      setMessage("بيانات الدخول غير صحيحة.");
      setLoading(false);
      return;
    }

    if (data.user?.id !== ADMIN_ID) {
      await supabase.auth.signOut();
      setMessage("هذا الحساب غير مصرح له بدخول لوحة الإدارة.");
      setLoading(false);
      return;
    }

    setLoggedIn(true);
    await loadVotes();
    setLoading(false);
  }

  async function loadVotes() {
    setLoading(true);
    setMessage("");

    const { data, error } = await supabase.rpc("admin_get_votes");

    if (error) {
      console.error(error);
      setMessage("تعذّر تحميل التصويتات.");
    } else {
      setVotes(data || []);
    }

    setLoading(false);
  }

  async function logout() {
    await supabase.auth.signOut();
    setLoggedIn(false);
    setVotes([]);
    setPassword("");
    setMessage("");
  }

  const filteredVotes = votes.filter((vote) =>
    `${vote.voter_name || ""} ${vote.contestant_name || ""} ${vote.category || ""}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  const uniqueVoters = new Set(votes.map((v) => v.voter_name)).size;

  if (!loggedIn) {
    return (
      <div dir="rtl" style={styles.page}>
        <form onSubmit={login} style={styles.loginCard}>
          <div style={styles.logo}>✦ 4FUN AWARDS ✦</div>
          <h1 style={styles.heading}>لوحة الإدارة</h1>
          <p style={styles.subtitle}>ADMIN CONTROL PANEL</p>

          <input
            style={styles.input}
            type="email"
            placeholder="البريد الإلكتروني"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />

          <input
            style={styles.input}
            type="password"
            placeholder="كلمة المرور"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />

          {message && <p style={styles.error}>{message}</p>}

          <button style={styles.button} disabled={loading}>
            {loading ? "جاري الدخول..." : "دخول لوحة الإدارة"}
          </button>
        </form>
      </div>
    );
  }

  return (
    <div dir="rtl" style={styles.page}>
      <div style={styles.dashboard}>
        <header style={styles.header}>
          <div>
            <div style={styles.logo}>✦ 4FUN AWARDS ✦</div>
            <h1 style={styles.heading}>لوحة التحكم</h1>
            <p style={styles.subtitle}>ADMIN DASHBOARD</p>
          </div>

          <button onClick={logout} style={styles.logout}>
            تسجيل الخروج
          </button>
        </header>

        <div style={styles.stats}>
          <div style={styles.statCard}>
            <span>إجمالي الأصوات</span>
            <strong>{votes.length}</strong>
          </div>

          <div style={styles.statCard}>
            <span>عدد المصوّتين بالأسماء</span>
            <strong>{uniqueVoters}</strong>
          </div>
        </div>

        <div style={styles.tableHeader}>
          <h2>سجل التصويتات</h2>

          <button onClick={loadVotes} style={styles.refresh}>
            ↻ تحديث
          </button>
        </div>

        <input
          style={styles.search}
          placeholder="ابحث باسم المصوّت أو المرشح أو الفئة..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />

        {message && <p style={styles.error}>{message}</p>}

        {loading ? (
          <p style={styles.subtitle}>جاري تحميل البيانات...</p>
        ) : filteredVotes.length === 0 ? (
          <p style={styles.empty}>لا توجد تصويتات لعرضها.</p>
        ) : (
          <div style={styles.tableWrap}>
            <table style={styles.table}>
              <thead>
                <tr>
                  <th>اسم المصوّت</th>
                  <th>الفئة</th>
                  <th>اختياره</th>
                  <th>وقت التصويت</th>
                </tr>
              </thead>

              <tbody>
                {filteredVotes.map((vote, index) => (
                  <tr key={`${vote.voter_name}-${vote.category}-${index}`}>
                    <td>{vote.voter_name || "غير مسجل"}</td>
                    <td>{vote.category}</td>
                    <td>{vote.contestant_name}</td>
                    <td>
                      {vote.voted_at
                        ? new Date(vote.voted_at).toLocaleString("ar-EG")
                        : "-"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <p style={styles.footer}>
          4FUN AWARDS — ADMIN ONLY
        </p>
      </div>
    </div>
  );
}

const styles = {
  page: {
    minHeight: "100vh",
    background: "#080808",
    color: "#f5f0e6",
    padding: "35px 15px",
    fontFamily: "Tajawal, sans-serif",
  },
  loginCard: {
    maxWidth: "430px",
    margin: "100px auto",
    padding: "35px 25px",
    background: "#15120d",
    border: "1px solid #9c762c",
    borderRadius: "18px",
    textAlign: "center",
  },
  dashboard: {
    maxWidth: "1200px",
    margin: "auto",
  },
  header: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    flexWrap: "wrap",
    gap: "20px",
    marginBottom: "35px",
  },
  logo: {
    color: "#d6ae55",
    fontWeight: "900",
    letterSpacing: "2px",
  },
  heading: {
    color: "#e3bd69",
    fontSize: "30px",
    margin: "12px 0 5px",
  },
  subtitle: {
    color: "#999",
    fontSize: "13px",
  },
  input: {
    width: "100%",
    padding: "14px",
    marginTop: "15px",
    borderRadius: "8px",
    border: "1px solid #594522",
    background: "#090909",
    color: "#fff",
    boxSizing: "border-box",
    fontSize: "15px",
  },
  button: {
    width: "100%",
    padding: "14px",
    marginTop: "20px",
    background: "#c49a45",
    color: "#080808",
    border: "none",
    borderRadius: "8px",
    fontWeight: "bold",
    cursor: "pointer",
  },
  logout: {
    padding: "11px 20px",
    background: "#241b12",
    color: "#e3bd69",
    border: "1px solid #8d6b30",
    borderRadius: "8px",
    cursor: "pointer",
  },
  stats: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
    gap: "15px",
    marginBottom: "35px",
  },
  statCard: {
    background: "#15120d",
    border: "1px solid #72582d",
    borderRadius: "12px",
    padding: "22px",
    display: "flex",
    flexDirection: "column",
    gap: "12px",
  },
  tableHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    flexWrap: "wrap",
  },
  refresh: {
    padding: "10px 18px",
    background: "#c49a45",
    color: "#111",
    border: "none",
    borderRadius: "7px",
    cursor: "pointer",
  },
  search: {
    width: "100%",
    boxSizing: "border-box",
    padding: "14px",
    margin: "18px 0",
    background: "#151515",
    color: "#fff",
    border: "1px solid #594522",
    borderRadius: "8px",
  },
  tableWrap: {
    overflowX: "auto",
    border: "1px solid #594522",
    borderRadius: "10px",
  },
  table: {
    width: "100%",
    minWidth: "700px",
    borderCollapse: "collapse",
    textAlign: "right",
  },
  error: {
    color: "#ff7777",
    marginTop: "15px",
  },
  empty: {
    color: "#aaa",
    textAlign: "center",
    padding: "35px",
  },
  footer: {
    textAlign: "center",
    color: "#777",
    marginTop: "40px",
    fontSize: "12px",
  },
};