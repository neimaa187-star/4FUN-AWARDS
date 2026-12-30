import { useEffect, useState } from "react";
import "../App.css";

const deadline = new Date("2027-01-01T00:00:00+02:00");

function getTimeLeft() {
  const difference = deadline.getTime() - Date.now();

  if (difference <= 0) {
    return { days: 0, hours: 0, minutes: 0, seconds: 0 };
  }

  return {
    days: Math.floor(difference / (1000 * 60 * 60 * 24)),
    hours: Math.floor((difference / (1000 * 60 * 60)) % 24),
    minutes: Math.floor((difference / (1000 * 60)) % 60),
    seconds: Math.floor((difference / 1000) % 60),
  };
}

function Countdown() {
  const [timeLeft, setTimeLeft] = useState(getTimeLeft);

  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft(getTimeLeft());
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  const finished = Object.values(timeLeft).every(value => value === 0);

  const units = [
    { label: "الأيام", value: timeLeft.days, icon: "✦" },
    { label: "الساعات", value: timeLeft.hours, icon: "◷" },
    { label: "الدقائق", value: timeLeft.minutes, icon: "◴" },
    { label: "الثواني", value: timeLeft.seconds, icon: "⏱" },
  ];

  return (
    <section className="countdown-page luxury-countdown" dir="rtl">

      <div className="countdown-decoration">✦</div>

      <div className="countdown-heading">
        <span className="countdown-eyebrow">
          ✦ THE BIG NIGHT IS COMING ✦
        </span>

        <h1>العد <span>التنازلي</span></h1>

        <p>
          اقتربت لحظة إعلان الأفضل في مجتمع 4FUN
        </p>

        <div className="countdown-divider">
          <span />
          ✧
          <span />
        </div>
      </div>

      {finished ? (
        <div className="countdown-finished">
          <span>🏆</span>
          <h2>انتهى التصويت!</h2>
          <p>شكرًا لكل من شارك في 4FUN AWARDS</p>
        </div>
      ) : (
        <div className="countdown-container luxury-countdown-grid">
          {units.map((unit) => (
            <div className="countdown-box luxury-countdown-box" key={unit.label}>
              <span className="countdown-unit-icon">{unit.icon}</span>

              <strong key={unit.value}>
                {String(unit.value).padStart(2, "0")}
              </strong>

              <p>{unit.label}</p>
            </div>
          ))}
        </div>
      )}

      <div className="countdown-footer">
        <span>4FUN</span> AWARDS
        <small>EVERY VOTE COUNTS</small>
      </div>

    </section>
  );
}

export default Countdown;