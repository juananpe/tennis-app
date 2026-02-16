import { useState, useEffect, useCallback } from "react";

const COURTS = [1, 2, 3, 4, 5];
const HOURS = Array.from({ length: 14 }, (_, i) => i + 7); // 7:00 - 20:00
const RATES = { R1: 28, R2: 18, R3: 8, R4: 35 };
const DAYS_OF_WEEK = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const MONTHS = ["January","February","March","April","May","June","July","August","September","October","November","December"];

const MEMBERS = [
  { id: "M001", password: "pass1", name: "Elena Voss", address: "14 Rue de Rivoli, Paris" },
  { id: "M002", password: "pass2", name: "James Whitfield", address: "88 Kensington High St, London" },
  { id: "M003", password: "pass3", name: "Sofia Martínez", address: "Calle Serrano 22, Madrid" },
  { id: "ADMIN", password: "admin", name: "Club Employee", address: "" },
];

function isPrimeRate(date, hour) {
  const day = date.getDay();
  return day === 0 || day === 6 || hour >= 18;
}

function formatDate(d) {
  return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`;
}

function getDaysInMonth(year, month) {
  return new Date(year, month + 1, 0).getDate();
}

function canCancel(bookingDate) {
  const today = new Date();
  today.setHours(0,0,0,0);
  const bDate = new Date(bookingDate);
  bDate.setHours(0,0,0,0);
  const diff = (bDate - today) / (1000*60*60*24);
  return diff >= 1;
}

// --- Components ---

function LoginScreen({ onLogin }) {
  const [memberId, setMemberId] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [focusField, setFocusField] = useState(null);

  const handleSubmit = () => {
    const member = MEMBERS.find(m => m.id === memberId && m.password === password);
    if (member) { onLogin(member); setError(""); }
    else setError("Invalid member number or password.");
  };

  return (
    <div style={styles.loginWrapper}>
      <div style={styles.loginLeft}>
        <div style={styles.loginLeftContent}>
          <div style={styles.brandMarkLogin}>⬢</div>
          <h1 style={styles.loginClubName}>The Broken<br/>Racket</h1>
          <p style={styles.loginSubtitle}>Tennis Club</p>
          <div style={styles.loginDivider}></div>
          <p style={styles.loginTagline}>Five courts. One passion.<br/>Book your game.</p>
        </div>
        <div style={styles.loginCourtLines}>
          {[...Array(6)].map((_, i) => (
            <div key={i} style={{...styles.courtLine, top: `${15 + i * 14}%`, width: `${40 + (i % 3) * 20}%`, opacity: 0.08 + (i % 3) * 0.04 }} />
          ))}
        </div>
      </div>

      <div style={styles.loginRight}>
        <div style={styles.loginForm}>
          <h2 style={styles.loginFormTitle}>Member Sign In</h2>
          <p style={styles.loginFormSub}>Enter your credentials to access the booking system</p>

          <label style={styles.inputLabel}>Member Number</label>
          <input
            style={{...styles.input, ...(focusField === "id" ? styles.inputFocus : {})}}
            placeholder="e.g. M001"
            value={memberId}
            onChange={e => setMemberId(e.target.value.toUpperCase())}
            onFocus={() => setFocusField("id")}
            onBlur={() => setFocusField(null)}
            onKeyDown={e => e.key === "Enter" && handleSubmit()}
          />

          <label style={styles.inputLabel}>Password</label>
          <input
            style={{...styles.input, ...(focusField === "pw" ? styles.inputFocus : {})}}
            type="password"
            placeholder="••••••••"
            value={password}
            onChange={e => setPassword(e.target.value)}
            onFocus={() => setFocusField("pw")}
            onBlur={() => setFocusField(null)}
            onKeyDown={e => e.key === "Enter" && handleSubmit()}
          />

          {error && <p style={styles.error}>{error}</p>}

          <button style={styles.btnPrimary} onClick={handleSubmit}>
            Sign In →
          </button>

          <div style={styles.demoBox}>
            <p style={styles.demoTitle}>Demo accounts</p>
            <p style={styles.demoText}>Member: <strong>M001</strong> / pass1 &nbsp;|&nbsp; Admin: <strong>ADMIN</strong> / admin</p>
          </div>
        </div>
      </div>
    </div>
  );
}

function NavBar({ user, view, setView, onLogout }) {
  const isAdmin = user.id === "ADMIN";
  const navItems = isAdmin
    ? [{ key: "bookings", label: "All Bookings" }, { key: "invoices", label: "Invoices" }]
    : [{ key: "book", label: "Book a Court" }, { key: "my", label: "My Bookings" }];

  return (
    <nav style={styles.nav}>
      <div style={styles.navLeft}>
        <span style={styles.navBrand}>⬢ The Broken Racket</span>
        <div style={styles.navLinks}>
          {navItems.map(item => (
            <button
              key={item.key}
              style={{...styles.navLink, ...(view === item.key ? styles.navLinkActive : {})}}
              onClick={() => setView(item.key)}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>
      <div style={styles.navRight}>
        <span style={styles.navUser}>{user.name}</span>
        <button style={styles.btnLogout} onClick={onLogout}>Sign Out</button>
      </div>
    </nav>
  );
}

function WeekSelector({ selectedDate, onDateChange }) {
  const getWeekStart = (d) => {
    const date = new Date(d);
    const day = date.getDay();
    date.setDate(date.getDate() - (day === 0 ? 6 : day - 1));
    return date;
  };

  const weekStart = getWeekStart(selectedDate);
  const weekDays = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(weekStart);
    d.setDate(d.getDate() + i);
    return d;
  });

  const today = new Date();
  today.setHours(0,0,0,0);
  const maxDate = new Date(today);
  maxDate.setMonth(maxDate.getMonth() + 1);

  const prevWeek = () => {
    const d = new Date(weekStart);
    d.setDate(d.getDate() - 7);
    if (d >= today) onDateChange(d);
    else onDateChange(today);
  };

  const nextWeek = () => {
    const d = new Date(weekStart);
    d.setDate(d.getDate() + 7);
    if (d <= maxDate) onDateChange(d);
  };

  const canGoPrev = weekStart > today;
  const nextWeekStart = new Date(weekStart);
  nextWeekStart.setDate(nextWeekStart.getDate() + 7);
  const canGoNext = nextWeekStart <= maxDate;

  return (
    <div style={styles.weekSelector}>
      <button style={{...styles.weekArrow, opacity: canGoPrev ? 1 : 0.3}} onClick={prevWeek} disabled={!canGoPrev}>‹</button>
      <div style={styles.weekDays}>
        {weekDays.map((d, i) => {
          const isSelected = formatDate(d) === formatDate(selectedDate);
          const isPast = d < today;
          const isBeyond = d > maxDate;
          const isToday = formatDate(d) === formatDate(today);
          const isWeekend = d.getDay() === 0 || d.getDay() === 6;
          return (
            <button
              key={i}
              style={{
                ...styles.dayBtn,
                ...(isSelected ? styles.dayBtnSelected : {}),
                ...(isPast || isBeyond ? styles.dayBtnDisabled : {}),
                ...(isWeekend && !isSelected ? styles.dayBtnWeekend : {}),
              }}
              onClick={() => !isPast && !isBeyond && onDateChange(d)}
              disabled={isPast || isBeyond}
            >
              <span style={styles.dayLabel}>{DAYS_OF_WEEK[d.getDay()]}</span>
              <span style={{...styles.dayNum, ...(isSelected ? styles.dayNumSelected : {})}}>{d.getDate()}</span>
              {isToday && <span style={styles.todayDot}>●</span>}
            </button>
          );
        })}
      </div>
      <button style={{...styles.weekArrow, opacity: canGoNext ? 1 : 0.3}} onClick={nextWeek} disabled={!canGoNext}>›</button>
    </div>
  );
}

function BookingGrid({ selectedDate, bookings, user, onBook }) {
  const dateStr = formatDate(selectedDate);
  const dayBookings = bookings.filter(b => b.date === dateStr && b.status !== "cancelled");

  const isBooked = (court, hour) => dayBookings.find(b => b.court === court && b.hour === hour);

  const today = new Date();
  today.setHours(0,0,0,0);
  const isToday = formatDate(selectedDate) === formatDate(today);

  return (
    <div style={styles.gridWrapper}>
      <div style={styles.gridContainer}>
        {/* Header */}
        <div style={styles.gridHeader}>
          <div style={styles.gridCorner}>
            <span style={styles.gridCornerText}>Time</span>
          </div>
          {COURTS.map(c => (
            <div key={c} style={styles.gridCourtHeader}>
              <span style={styles.courtIcon}>◎</span>
              <span>Court {c}</span>
            </div>
          ))}
        </div>

        {/* Rows */}
        {HOURS.map(hour => {
          const isPastHour = isToday && hour <= new Date().getHours();
          const prime = isPrimeRate(selectedDate, hour);
          return (
            <div key={hour} style={{...styles.gridRow, ...(prime ? styles.gridRowPrime : {})}}>
              <div style={styles.gridTime}>
                <span style={styles.timeText}>{String(hour).padStart(2,"0")}:00</span>
                <span style={styles.rateTag}>{prime ? "R1" : "R2"}</span>
              </div>
              {COURTS.map(c => {
                const booking = isBooked(c, hour);
                const isOwn = booking && booking.memberId === user.id;
                return (
                  <div
                    key={c}
                    style={{
                      ...styles.gridCell,
                      ...(booking ? (isOwn ? styles.cellOwn : styles.cellBooked) : {}),
                      ...(isPastHour ? styles.cellPast : {}),
                      ...(!booking && !isPastHour ? styles.cellAvailable : {}),
                    }}
                    onClick={() => !booking && !isPastHour && onBook(c, hour)}
                    title={booking ? (isOwn ? "Your booking" : `Booked by ${booking.memberId}`) : (isPastHour ? "Past" : "Click to book")}
                  >
                    {booking ? (
                      <span style={styles.cellText}>{isOwn ? "You" : "●"}</span>
                    ) : isPastHour ? (
                      <span style={styles.cellTextPast}>—</span>
                    ) : (
                      <span style={styles.cellTextOpen}>+</span>
                    )}
                  </div>
                );
              })}
            </div>
          );
        })}
      </div>

      <div style={styles.legend}>
        <div style={styles.legendItem}><span style={{...styles.legendDot, background: "#1a5e3a"}}></span> Your booking</div>
        <div style={styles.legendItem}><span style={{...styles.legendDot, background: "#b8543c"}}></span> Occupied</div>
        <div style={styles.legendItem}><span style={{...styles.legendDot, background: "rgba(26,94,58,0.08)", border: "1.5px dashed #1a5e3a"}}></span> Available</div>
        <div style={styles.legendItem}><span style={styles.rateTagLegend}>R1</span> €{RATES.R1}/h (prime)</div>
        <div style={styles.legendItem}><span style={{...styles.rateTagLegend, background: "#e8e4df", color: "#6b6256"}}>R2</span> €{RATES.R2}/h (normal)</div>
      </div>
    </div>
  );
}

function BookingView({ user, bookings, setBookings }) {
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [confirmModal, setConfirmModal] = useState(null);

  const handleBook = (court, hour) => {
    const prime = isPrimeRate(selectedDate, hour);
    setConfirmModal({ court, hour, date: new Date(selectedDate), rate: prime ? "R1" : "R2", amount: prime ? RATES.R1 : RATES.R2 });
  };

  const confirmBooking = () => {
    const m = confirmModal;
    setBookings(prev => [...prev, {
      id: `B${Date.now()}`,
      memberId: user.id,
      court: m.court,
      hour: m.hour,
      date: formatDate(m.date),
      rate: m.rate,
      amount: m.amount,
      status: "active",
    }]);
    setConfirmModal(null);
  };

  const monthLabel = `${MONTHS[selectedDate.getMonth()]} ${selectedDate.getFullYear()}`;

  return (
    <div style={styles.viewContainer}>
      <div style={styles.viewHeader}>
        <div>
          <h1 style={styles.viewTitle}>Book a Court</h1>
          <p style={styles.viewSubtitle}>{monthLabel} — Select a day and time slot</p>
        </div>
      </div>
      <WeekSelector selectedDate={selectedDate} onDateChange={setSelectedDate} />
      <BookingGrid selectedDate={selectedDate} bookings={bookings} user={user} onBook={handleBook} />

      {confirmModal && (
        <div style={styles.modalOverlay} onClick={() => setConfirmModal(null)}>
          <div style={styles.modal} onClick={e => e.stopPropagation()}>
            <h3 style={styles.modalTitle}>Confirm Booking</h3>
            <div style={styles.modalBody}>
              <div style={styles.modalRow}><span style={styles.modalLabel}>Date</span><span style={styles.modalValue}>{confirmModal.date.toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long" })}</span></div>
              <div style={styles.modalRow}><span style={styles.modalLabel}>Court</span><span style={styles.modalValue}>Court {confirmModal.court}</span></div>
              <div style={styles.modalRow}><span style={styles.modalLabel}>Time</span><span style={styles.modalValue}>{String(confirmModal.hour).padStart(2,"0")}:00 – {String(confirmModal.hour+1).padStart(2,"0")}:00</span></div>
              <div style={{...styles.modalRow, borderTop: "1px solid #e8e4df", paddingTop: 12, marginTop: 4}}>
                <span style={styles.modalLabel}>Rate ({confirmModal.rate})</span>
                <span style={{...styles.modalValue, fontWeight: 700, color: "#1a5e3a"}}>€{confirmModal.amount}</span>
              </div>
            </div>
            <div style={styles.modalActions}>
              <button style={styles.btnSecondary} onClick={() => setConfirmModal(null)}>Cancel</button>
              <button style={styles.btnPrimary} onClick={confirmBooking}>Confirm Booking</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function MyBookings({ user, bookings, setBookings }) {
  const myBookings = bookings.filter(b => b.memberId === user.id).sort((a,b) => {
    if (a.date !== b.date) return a.date > b.date ? 1 : -1;
    return a.hour - b.hour;
  });

  const handleCancel = (id) => {
    setBookings(prev => prev.map(b => b.id === id ? {...b, status: "cancelled", rate: "R3", amount: RATES.R3} : b));
  };

  const upcoming = myBookings.filter(b => b.status === "active" && b.date >= formatDate(new Date()));
  const past = myBookings.filter(b => b.status !== "active" || b.date < formatDate(new Date()));

  const BookingCard = ({ b }) => {
    const d = new Date(b.date + "T00:00:00");
    const canCx = b.status === "active" && canCancel(b.date);
    const statusColors = { active: "#1a5e3a", cancelled: "#b8543c", unused: "#8a7e72" };
    return (
      <div style={styles.bookingCard}>
        <div style={styles.bookingCardLeft}>
          <div style={styles.bookingDate}>
            <span style={styles.bookingDateDay}>{d.getDate()}</span>
            <span style={styles.bookingDateMonth}>{MONTHS[d.getMonth()].slice(0,3)}</span>
          </div>
        </div>
        <div style={styles.bookingCardCenter}>
          <span style={styles.bookingCourtLabel}>Court {b.court}</span>
          <span style={styles.bookingTimeLabel}>{String(b.hour).padStart(2,"0")}:00 – {String(b.hour+1).padStart(2,"0")}:00</span>
          <span style={styles.bookingDayLabel}>{d.toLocaleDateString("en-GB", { weekday: "long" })}</span>
        </div>
        <div style={styles.bookingCardRight}>
          <span style={{...styles.statusBadge, background: statusColors[b.status] || "#8a7e72", }}>{b.status}</span>
          <span style={styles.bookingAmount}>€{b.amount} <span style={styles.bookingRate}>({b.rate})</span></span>
          {canCx && <button style={styles.btnCancel} onClick={() => handleCancel(b.id)}>Cancel</button>}
        </div>
      </div>
    );
  };

  return (
    <div style={styles.viewContainer}>
      <div style={styles.viewHeader}>
        <h1 style={styles.viewTitle}>My Bookings</h1>
        <p style={styles.viewSubtitle}>{myBookings.length} total reservations</p>
      </div>

      {upcoming.length > 0 && (
        <>
          <h2 style={styles.sectionTitle}>Upcoming</h2>
          {upcoming.map(b => <BookingCard key={b.id} b={b} />)}
        </>
      )}
      {past.length > 0 && (
        <>
          <h2 style={{...styles.sectionTitle, marginTop: 32}}>Past & Cancelled</h2>
          {past.map(b => <BookingCard key={b.id} b={b} />)}
        </>
      )}
      {myBookings.length === 0 && (
        <div style={styles.emptyState}>
          <span style={styles.emptyIcon}>◎</span>
          <p style={styles.emptyText}>No bookings yet. Head to "Book a Court" to reserve your first slot.</p>
        </div>
      )}
    </div>
  );
}

function InvoiceView({ bookings }) {
  const [selectedMember, setSelectedMember] = useState(null);
  const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth());
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());

  const members = MEMBERS.filter(m => m.id !== "ADMIN");

  const getInvoice = (member) => {
    const memberBookings = bookings.filter(b => {
      const d = new Date(b.date + "T00:00:00");
      return b.memberId === member.id && d.getMonth() === selectedMonth && d.getFullYear() === selectedYear;
    });
    const total = memberBookings.reduce((s, b) => s + b.amount, 0);
    return { member, bookings: memberBookings, total };
  };

  const invoiceData = selectedMember ? getInvoice(selectedMember) : null;

  return (
    <div style={styles.viewContainer}>
      <div style={styles.viewHeader}>
        <h1 style={styles.viewTitle}>Invoices</h1>
        <p style={styles.viewSubtitle}>Generate monthly invoices for club members</p>
      </div>

      <div style={styles.invoiceControls}>
        <div>
          <label style={styles.inputLabel}>Month</label>
          <select style={styles.select} value={selectedMonth} onChange={e => setSelectedMonth(+e.target.value)}>
            {MONTHS.map((m, i) => <option key={i} value={i}>{m}</option>)}
          </select>
        </div>
        <div>
          <label style={styles.inputLabel}>Year</label>
          <select style={styles.select} value={selectedYear} onChange={e => setSelectedYear(+e.target.value)}>
            {[2025, 2026, 2027].map(y => <option key={y} value={y}>{y}</option>)}
          </select>
        </div>
        <div>
          <label style={styles.inputLabel}>Member</label>
          <select style={styles.select} value={selectedMember?.id || ""} onChange={e => setSelectedMember(members.find(m => m.id === e.target.value) || null)}>
            <option value="">— Select member —</option>
            {members.map(m => <option key={m.id} value={m.id}>{m.name} ({m.id})</option>)}
          </select>
        </div>
        <div style={{ display: "flex", alignItems: "flex-end" }}>
          <button style={{...styles.btnPrimary, marginTop: 0}} onClick={() => { if (!selectedMember) alert("Select a member first."); }}>
            Print All Invoices
          </button>
        </div>
      </div>

      {invoiceData && (
        <div style={styles.invoicePaper}>
          <div style={styles.invoiceHeader}>
            <div>
              <h2 style={styles.invoiceClub}>⬢ The Broken Racket Tennis Club</h2>
              <p style={styles.invoiceAddr}>42 Baseline Avenue, London SW1A 1AA</p>
            </div>
            <div style={styles.invoiceRight}>
              <h3 style={styles.invoiceLabel}>INVOICE</h3>
              <p style={styles.invoicePeriod}>{MONTHS[selectedMonth]} {selectedYear}</p>
            </div>
          </div>

          <div style={styles.invoiceDivider}></div>

          <div style={styles.invoiceTo}>
            <p style={styles.invoiceToLabel}>Billed to</p>
            <p style={styles.invoiceToName}>{invoiceData.member.name}</p>
            <p style={styles.invoiceToAddr}>{invoiceData.member.address}</p>
            <p style={styles.invoiceToId}>Member #{invoiceData.member.id}</p>
          </div>

          {invoiceData.bookings.length > 0 ? (
            <table style={styles.invoiceTable}>
              <thead>
                <tr>
                  <th style={styles.th}>Date</th>
                  <th style={styles.th}>Court</th>
                  <th style={styles.th}>Time</th>
                  <th style={styles.th}>Status</th>
                  <th style={styles.th}>Rate</th>
                  <th style={{...styles.th, textAlign: "right"}}>Amount</th>
                </tr>
              </thead>
              <tbody>
                {invoiceData.bookings.map(b => (
                  <tr key={b.id}>
                    <td style={styles.td}>{b.date}</td>
                    <td style={styles.td}>Court {b.court}</td>
                    <td style={styles.td}>{String(b.hour).padStart(2,"0")}:00</td>
                    <td style={styles.td}><span style={{...styles.statusBadgeSm, background: b.status === "active" ? "#1a5e3a" : b.status === "cancelled" ? "#b8543c" : "#8a7e72"}}>{b.status}</span></td>
                    <td style={styles.td}>{b.rate}</td>
                    <td style={{...styles.td, textAlign: "right", fontWeight: 600}}>€{b.amount.toFixed(2)}</td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr>
                  <td colSpan={5} style={{...styles.td, textAlign: "right", fontWeight: 700, borderTop: "2px solid #2c2418"}}>Total</td>
                  <td style={{...styles.td, textAlign: "right", fontWeight: 700, fontSize: 18, borderTop: "2px solid #2c2418", color: "#1a5e3a"}}>€{invoiceData.total.toFixed(2)}</td>
                </tr>
              </tfoot>
            </table>
          ) : (
            <p style={styles.invoiceEmpty}>No bookings for this period.</p>
          )}

          <div style={styles.invoiceFooter}>
            <p>Rate legend: R1 (prime, €{RATES.R1}) · R2 (normal, €{RATES.R2}) · R3 (cancellation, €{RATES.R3}) · R4 (unused, €{RATES.R4})</p>
            <p>Payment due within 30 days of invoice date.</p>
          </div>
        </div>
      )}
    </div>
  );
}

function AllBookingsView({ bookings }) {
  const [filter, setFilter] = useState("all");
  const filtered = filter === "all" ? bookings : bookings.filter(b => b.status === filter);
  const sorted = [...filtered].sort((a,b) => a.date > b.date ? -1 : 1);

  return (
    <div style={styles.viewContainer}>
      <div style={styles.viewHeader}>
        <h1 style={styles.viewTitle}>All Bookings</h1>
        <p style={styles.viewSubtitle}>{bookings.length} total across all members</p>
      </div>
      <div style={{ display: "flex", gap: 8, marginBottom: 24 }}>
        {["all", "active", "cancelled"].map(f => (
          <button key={f} style={{...styles.filterBtn, ...(filter === f ? styles.filterBtnActive : {})}} onClick={() => setFilter(f)}>
            {f.charAt(0).toUpperCase() + f.slice(1)}
          </button>
        ))}
      </div>
      <table style={styles.invoiceTable}>
        <thead>
          <tr>
            <th style={styles.th}>Member</th>
            <th style={styles.th}>Date</th>
            <th style={styles.th}>Court</th>
            <th style={styles.th}>Time</th>
            <th style={styles.th}>Status</th>
            <th style={styles.th}>Rate</th>
            <th style={{...styles.th, textAlign: "right"}}>Amount</th>
          </tr>
        </thead>
        <tbody>
          {sorted.map(b => (
            <tr key={b.id}>
              <td style={styles.td}>{b.memberId}</td>
              <td style={styles.td}>{b.date}</td>
              <td style={styles.td}>Court {b.court}</td>
              <td style={styles.td}>{String(b.hour).padStart(2,"0")}:00</td>
              <td style={styles.td}><span style={{...styles.statusBadgeSm, background: b.status === "active" ? "#1a5e3a" : "#b8543c"}}>{b.status}</span></td>
              <td style={styles.td}>{b.rate}</td>
              <td style={{...styles.td, textAlign: "right", fontWeight: 600}}>€{b.amount.toFixed(2)}</td>
            </tr>
          ))}
        </tbody>
      </table>
      {sorted.length === 0 && (
        <div style={styles.emptyState}>
          <span style={styles.emptyIcon}>◎</span>
          <p style={styles.emptyText}>No bookings found.</p>
        </div>
      )}
    </div>
  );
}

// --- Main App ---
export default function App() {
  const [user, setUser] = useState(null);
  const [view, setView] = useState("book");
  const [bookings, setBookings] = useState([]);

  const handleLogin = (member) => {
    setUser(member);
    setView(member.id === "ADMIN" ? "bookings" : "book");
  };

  const handleLogout = () => {
    setUser(null);
    setView("book");
  };

  if (!user) return <LoginScreen onLogin={handleLogin} />;

  const isAdmin = user.id === "ADMIN";

  return (
    <div style={styles.app}>
      <NavBar user={user} view={view} setView={setView} onLogout={handleLogout} />
      <main style={styles.main}>
        {!isAdmin && view === "book" && <BookingView user={user} bookings={bookings} setBookings={setBookings} />}
        {!isAdmin && view === "my" && <MyBookings user={user} bookings={bookings} setBookings={setBookings} />}
        {isAdmin && view === "bookings" && <AllBookingsView bookings={bookings} />}
        {isAdmin && view === "invoices" && <InvoiceView bookings={bookings} />}
      </main>
    </div>
  );
}

// --- Styles ---
const styles = {
  // Login
  loginWrapper: { display: "flex", minHeight: "100vh", fontFamily: "'DM Sans', 'Segoe UI', sans-serif", background: "#f5f1ec" },
  loginLeft: { flex: "0 0 44%", background: "linear-gradient(160deg, #1a5e3a 0%, #0d3420 60%, #0a2818 100%)", display: "flex", alignItems: "center", justifyContent: "center", position: "relative", overflow: "hidden", padding: 40 },
  loginLeftContent: { position: "relative", zIndex: 2, color: "#fff" },
  brandMarkLogin: { fontSize: 36, color: "#c8e6a0", marginBottom: 16, opacity: 0.9 },
  loginClubName: { fontSize: 52, fontWeight: 800, lineHeight: 1.05, letterSpacing: "-1.5px", color: "#fff", margin: 0, fontFamily: "'DM Serif Display', Georgia, serif" },
  loginSubtitle: { fontSize: 18, fontWeight: 400, color: "#a8d4b8", marginTop: 4, letterSpacing: "3px", textTransform: "uppercase" },
  loginDivider: { width: 48, height: 2, background: "#c8e6a0", margin: "28px 0", opacity: 0.5 },
  loginTagline: { fontSize: 16, color: "#8cbfa0", lineHeight: 1.6 },
  loginCourtLines: { position: "absolute", inset: 0, zIndex: 1 },
  courtLine: { position: "absolute", height: 1, background: "#fff", left: "10%" },
  loginRight: { flex: 1, display: "flex", alignItems: "center", justifyContent: "center", padding: 40 },
  loginForm: { width: "100%", maxWidth: 400 },
  loginFormTitle: { fontSize: 28, fontWeight: 700, color: "#2c2418", margin: "0 0 8px", fontFamily: "'DM Serif Display', Georgia, serif" },
  loginFormSub: { fontSize: 14, color: "#8a7e72", margin: "0 0 32px" },
  inputLabel: { display: "block", fontSize: 12, fontWeight: 600, color: "#6b6256", textTransform: "uppercase", letterSpacing: "1px", marginBottom: 6, marginTop: 20 },
  input: { width: "100%", padding: "14px 16px", fontSize: 15, border: "1.5px solid #d5cfc7", borderRadius: 8, background: "#fff", outline: "none", color: "#2c2418", transition: "border .2s", boxSizing: "border-box", fontFamily: "'DM Sans', sans-serif" },
  inputFocus: { borderColor: "#1a5e3a", boxShadow: "0 0 0 3px rgba(26,94,58,0.1)" },
  error: { color: "#b8543c", fontSize: 13, margin: "12px 0 0" },
  btnPrimary: { display: "inline-block", padding: "14px 32px", fontSize: 15, fontWeight: 600, color: "#fff", background: "#1a5e3a", border: "none", borderRadius: 8, cursor: "pointer", marginTop: 28, fontFamily: "'DM Sans', sans-serif", letterSpacing: "0.3px", transition: "background .2s" },
  btnSecondary: { padding: "14px 32px", fontSize: 15, fontWeight: 600, color: "#2c2418", background: "#e8e4df", border: "none", borderRadius: 8, cursor: "pointer", fontFamily: "'DM Sans', sans-serif" },
  demoBox: { marginTop: 32, padding: "16px 20px", background: "#eae6e0", borderRadius: 8 },
  demoTitle: { fontSize: 11, fontWeight: 700, textTransform: "uppercase", letterSpacing: "1px", color: "#8a7e72", margin: "0 0 6px" },
  demoText: { fontSize: 13, color: "#6b6256", margin: 0 },

  // Nav
  nav: { display: "flex", justifyContent: "space-between", alignItems: "center", padding: "0 32px", height: 64, background: "#fff", borderBottom: "1px solid #e8e4df", position: "sticky", top: 0, zIndex: 100, fontFamily: "'DM Sans', sans-serif" },
  navLeft: { display: "flex", alignItems: "center", gap: 32 },
  navBrand: { fontSize: 16, fontWeight: 700, color: "#1a5e3a", letterSpacing: "-0.3px" },
  navLinks: { display: "flex", gap: 4 },
  navLink: { padding: "8px 16px", fontSize: 14, fontWeight: 500, color: "#6b6256", background: "none", border: "none", cursor: "pointer", borderRadius: 6, fontFamily: "'DM Sans', sans-serif", transition: "all .15s" },
  navLinkActive: { color: "#1a5e3a", background: "rgba(26,94,58,0.08)", fontWeight: 600 },
  navRight: { display: "flex", alignItems: "center", gap: 16 },
  navUser: { fontSize: 13, color: "#8a7e72", fontWeight: 500 },
  btnLogout: { padding: "6px 14px", fontSize: 13, fontWeight: 500, color: "#b8543c", background: "none", border: "1.5px solid #e0c8c0", borderRadius: 6, cursor: "pointer", fontFamily: "'DM Sans', sans-serif" },

  // App
  app: { minHeight: "100vh", background: "#f5f1ec", fontFamily: "'DM Sans', 'Segoe UI', sans-serif" },
  main: { maxWidth: 1120, margin: "0 auto", padding: "32px 24px" },

  // View
  viewContainer: {},
  viewHeader: { marginBottom: 28 },
  viewTitle: { fontSize: 32, fontWeight: 800, color: "#2c2418", margin: 0, fontFamily: "'DM Serif Display', Georgia, serif", letterSpacing: "-0.5px" },
  viewSubtitle: { fontSize: 15, color: "#8a7e72", margin: "4px 0 0" },

  // Week selector
  weekSelector: { display: "flex", alignItems: "center", gap: 8, marginBottom: 24, background: "#fff", borderRadius: 12, padding: "8px 12px", border: "1px solid #e8e4df" },
  weekArrow: { width: 36, height: 36, border: "none", background: "none", fontSize: 24, color: "#2c2418", cursor: "pointer", borderRadius: 8, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: "serif" },
  weekDays: { display: "flex", flex: 1, gap: 4 },
  dayBtn: { flex: 1, padding: "10px 4px", border: "none", background: "none", cursor: "pointer", borderRadius: 10, textAlign: "center", transition: "all .15s", fontFamily: "'DM Sans', sans-serif" },
  dayBtnSelected: { background: "#1a5e3a", color: "#fff" },
  dayBtnDisabled: { opacity: 0.3, cursor: "default" },
  dayBtnWeekend: { background: "rgba(184,84,60,0.06)" },
  dayLabel: { display: "block", fontSize: 11, fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.5px", opacity: 0.7, marginBottom: 2 },
  dayNum: { display: "block", fontSize: 20, fontWeight: 700, color: "#2c2418" },
  dayNumSelected: { color: "#fff" },
  todayDot: { display: "block", fontSize: 6, color: "#1a5e3a", marginTop: 2 },

  // Grid
  gridWrapper: {},
  gridContainer: { background: "#fff", borderRadius: 12, overflow: "hidden", border: "1px solid #e0dbd4" },
  gridHeader: { display: "grid", gridTemplateColumns: "80px repeat(5, 1fr)", borderBottom: "2px solid #2c2418" },
  gridCorner: { padding: "14px 12px", background: "#2c2418", display: "flex", alignItems: "center" },
  gridCornerText: { fontSize: 11, fontWeight: 600, color: "#a89e90", textTransform: "uppercase", letterSpacing: "1px" },
  gridCourtHeader: { padding: "14px 8px", textAlign: "center", fontSize: 13, fontWeight: 700, color: "#2c2418", display: "flex", alignItems: "center", justifyContent: "center", gap: 6 },
  courtIcon: { fontSize: 14, color: "#1a5e3a", opacity: 0.6 },
  gridRow: { display: "grid", gridTemplateColumns: "80px repeat(5, 1fr)", borderBottom: "1px solid #eeebe6" },
  gridRowPrime: { background: "rgba(184,84,60,0.02)" },
  gridTime: { padding: "10px 12px", display: "flex", flexDirection: "column", alignItems: "flex-start", justifyContent: "center", gap: 3 },
  timeText: { fontSize: 14, fontWeight: 600, color: "#2c2418", fontFamily: "'DM Mono', monospace" },
  rateTag: { fontSize: 9, fontWeight: 700, padding: "1px 5px", borderRadius: 3, background: "rgba(184,84,60,0.1)", color: "#b8543c", letterSpacing: "0.5px" },
  gridCell: { padding: 6, display: "flex", alignItems: "center", justifyContent: "center", minHeight: 44, borderLeft: "1px solid #f0ece7", transition: "all .1s" },
  cellAvailable: { cursor: "pointer" },
  cellOwn: { background: "rgba(26,94,58,0.1)" },
  cellBooked: { background: "rgba(184,84,60,0.07)" },
  cellPast: { background: "#f9f7f4", opacity: 0.5 },
  cellText: { fontSize: 12, fontWeight: 700, color: "#1a5e3a" },
  cellTextPast: { fontSize: 12, color: "#ccc" },
  cellTextOpen: { fontSize: 18, color: "#1a5e3a", opacity: 0.2, fontWeight: 300 },

  // Legend
  legend: { display: "flex", gap: 20, padding: "16px 0", flexWrap: "wrap" },
  legendItem: { display: "flex", alignItems: "center", gap: 6, fontSize: 12, color: "#6b6256" },
  legendDot: { width: 14, height: 14, borderRadius: 4, display: "inline-block" },
  rateTagLegend: { fontSize: 10, fontWeight: 700, padding: "2px 6px", borderRadius: 3, background: "rgba(184,84,60,0.1)", color: "#b8543c" },

  // Booking cards
  sectionTitle: { fontSize: 14, fontWeight: 700, textTransform: "uppercase", letterSpacing: "1.5px", color: "#8a7e72", margin: "0 0 16px" },
  bookingCard: { display: "flex", alignItems: "center", background: "#fff", borderRadius: 10, padding: "16px 20px", marginBottom: 10, border: "1px solid #e8e4df", gap: 20 },
  bookingCardLeft: {},
  bookingDate: { display: "flex", flexDirection: "column", alignItems: "center", width: 52, padding: "8px 0", background: "#f5f1ec", borderRadius: 8 },
  bookingDateDay: { fontSize: 22, fontWeight: 800, color: "#2c2418", lineHeight: 1 },
  bookingDateMonth: { fontSize: 11, fontWeight: 600, color: "#8a7e72", textTransform: "uppercase", marginTop: 2 },
  bookingCardCenter: { flex: 1, display: "flex", flexDirection: "column", gap: 2 },
  bookingCourtLabel: { fontSize: 16, fontWeight: 700, color: "#2c2418" },
  bookingTimeLabel: { fontSize: 14, color: "#6b6256", fontFamily: "'DM Mono', monospace" },
  bookingDayLabel: { fontSize: 12, color: "#a89e90" },
  bookingCardRight: { display: "flex", flexDirection: "column", alignItems: "flex-end", gap: 6 },
  statusBadge: { fontSize: 10, fontWeight: 700, color: "#fff", padding: "3px 10px", borderRadius: 12, textTransform: "uppercase", letterSpacing: "0.5px" },
  statusBadgeSm: { fontSize: 9, fontWeight: 700, color: "#fff", padding: "2px 8px", borderRadius: 10, textTransform: "uppercase" },
  bookingAmount: { fontSize: 16, fontWeight: 700, color: "#2c2418" },
  bookingRate: { fontSize: 11, fontWeight: 500, color: "#8a7e72" },
  btnCancel: { padding: "5px 12px", fontSize: 11, fontWeight: 600, color: "#b8543c", background: "none", border: "1.5px solid #e0c8c0", borderRadius: 6, cursor: "pointer", fontFamily: "'DM Sans', sans-serif" },

  // Modal
  modalOverlay: { position: "fixed", inset: 0, background: "rgba(44,36,24,0.5)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 1000, backdropFilter: "blur(4px)" },
  modal: { background: "#fff", borderRadius: 16, padding: "32px", maxWidth: 420, width: "90%", boxShadow: "0 24px 48px rgba(0,0,0,0.15)" },
  modalTitle: { fontSize: 22, fontWeight: 700, color: "#2c2418", margin: "0 0 20px", fontFamily: "'DM Serif Display', Georgia, serif" },
  modalBody: { display: "flex", flexDirection: "column", gap: 10 },
  modalRow: { display: "flex", justifyContent: "space-between", alignItems: "center" },
  modalLabel: { fontSize: 13, color: "#8a7e72" },
  modalValue: { fontSize: 14, fontWeight: 600, color: "#2c2418" },
  modalActions: { display: "flex", gap: 12, marginTop: 24, justifyContent: "flex-end" },

  // Invoice
  invoiceControls: { display: "flex", gap: 20, flexWrap: "wrap", alignItems: "flex-end", marginBottom: 32, padding: "20px 24px", background: "#fff", borderRadius: 12, border: "1px solid #e8e4df" },
  select: { padding: "12px 14px", fontSize: 14, border: "1.5px solid #d5cfc7", borderRadius: 8, background: "#fff", color: "#2c2418", fontFamily: "'DM Sans', sans-serif", minWidth: 160 },
  invoicePaper: { background: "#fff", borderRadius: 12, padding: "48px", border: "1px solid #e0dbd4", boxShadow: "0 4px 20px rgba(0,0,0,0.04)" },
  invoiceHeader: { display: "flex", justifyContent: "space-between", alignItems: "flex-start" },
  invoiceClub: { fontSize: 20, fontWeight: 700, color: "#1a5e3a", margin: 0 },
  invoiceAddr: { fontSize: 13, color: "#8a7e72", margin: "4px 0 0" },
  invoiceRight: { textAlign: "right" },
  invoiceLabel: { fontSize: 28, fontWeight: 800, color: "#2c2418", margin: 0, letterSpacing: "2px", fontFamily: "'DM Serif Display', Georgia, serif" },
  invoicePeriod: { fontSize: 14, color: "#6b6256", marginTop: 4 },
  invoiceDivider: { height: 2, background: "#1a5e3a", margin: "24px 0", opacity: 0.2 },
  invoiceTo: { marginBottom: 28 },
  invoiceToLabel: { fontSize: 10, fontWeight: 700, textTransform: "uppercase", letterSpacing: "1.5px", color: "#8a7e72", margin: "0 0 6px" },
  invoiceToName: { fontSize: 18, fontWeight: 700, color: "#2c2418", margin: "0 0 2px" },
  invoiceToAddr: { fontSize: 14, color: "#6b6256", margin: 0 },
  invoiceToId: { fontSize: 12, color: "#a89e90", marginTop: 4 },
  invoiceTable: { width: "100%", borderCollapse: "collapse" },
  th: { textAlign: "left", padding: "10px 12px", fontSize: 10, fontWeight: 700, textTransform: "uppercase", letterSpacing: "1px", color: "#8a7e72", borderBottom: "2px solid #e8e4df" },
  td: { padding: "10px 12px", fontSize: 13, color: "#2c2418", borderBottom: "1px solid #f0ece7" },
  invoiceEmpty: { padding: "32px 0", textAlign: "center", color: "#8a7e72", fontSize: 14 },
  invoiceFooter: { marginTop: 32, paddingTop: 20, borderTop: "1px solid #e8e4df", fontSize: 11, color: "#a89e90", lineHeight: 1.8 },

  // Misc
  emptyState: { display: "flex", flexDirection: "column", alignItems: "center", padding: "64px 0" },
  emptyIcon: { fontSize: 48, color: "#d5cfc7", marginBottom: 16 },
  emptyText: { fontSize: 15, color: "#8a7e72", textAlign: "center" },
  filterBtn: { padding: "8px 18px", fontSize: 13, fontWeight: 500, border: "1.5px solid #d5cfc7", borderRadius: 8, background: "#fff", color: "#6b6256", cursor: "pointer", fontFamily: "'DM Sans', sans-serif" },
  filterBtnActive: { background: "#1a5e3a", color: "#fff", borderColor: "#1a5e3a" },
};
