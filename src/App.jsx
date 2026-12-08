import { createContext, useContext, useEffect, useRef, useState } from "react";
import { SITE, NAV, ROOMS, DINING, PERKS, EVENTS, GALLERY, AM } from "./data";

const Lang = createContext({ lang: "en", setLang: () => {} });
const useT = () => {
  const { lang } = useContext(Lang);
  return (s) => (lang === "am" && AM[s]) || s;
};
const wa = (msg) => `https://wa.me/${SITE.wa}?text=${encodeURIComponent(msg)}`;
const tel = `tel:${SITE.phone.replace(/\s/g, "")}`;
const ext = { target: "_blank", rel: "noopener noreferrer" };

function Img({ src, alt, className = "" }) {
  const [bad, setBad] = useState(false);
  if (!src || bad)
    return (
      <div className={`ph ${className}`} role="img" aria-label={alt}>
        <span>A</span>
      </div>
    );
  return <img className={className} src={src} alt={alt} loading="lazy" decoding="async" onError={() => setBad(true)} />;
}

function Head({ title, text }) {
  const t = useT();
  return (
    <div className="head">
      <h2>{t(title)}</h2>
      {text && <p>{t(text)}</p>}
    </div>
  );
}

function Price({ value }) {
  const t = useT();
  if (!value) return <p className="price ask">{t("Ask for today's rate")}</p>;
  return (
    <p className="price">
      <small>{t("From")}</small> <b>{Number(value).toLocaleString("en-US")}</b> {SITE.currency} <small>{t("per night")}</small>
    </p>
  );
}

function Nav() {
  const t = useT();
  const { lang, setLang } = useContext(Lang);
  const [open, setOpen] = useState(false);
  const [solid, setSolid] = useState(false);
  useEffect(() => {
    const f = () => setSolid(window.scrollY > 40);
    f();
    window.addEventListener("scroll", f, { passive: true });
    return () => window.removeEventListener("scroll", f);
  }, []);
  const close = () => setOpen(false);
  return (
    <header className={`nav ${solid || open ? "solid" : ""}`}>
      <a className="logo" href="#top" onClick={close}>
        <b>Adila</b>
        <small>Hotel, Hossana</small>
      </a>
      <nav className={open ? "open" : ""} aria-label="Main">
        {NAV.map((n) => (
          <a key={n.id} href={`#${n.id}`} onClick={close}>{t(n.label)}</a>
        ))}
      </nav>
      <button className="lang" onClick={() => setLang(lang === "en" ? "am" : "en")} aria-label="Change language">
        {lang === "en" ? "አማ" : "EN"}
      </button>
      <a className="btn gold sm hide-m" href="#book">{t("Book a stay")}</a>
      <button className="burger" aria-label="Menu" aria-expanded={open} onClick={() => setOpen(!open)}>
        <i /><i />
      </button>
    </header>
  );
}

function Hero() {
  const t = useT();
  const bg = useRef(null);
  const reduced = typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const [vid, setVid] = useState(!reduced && !!SITE.heroVideo);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    if (reduced) return;
    const f = () => {
      if (bg.current) bg.current.style.transform = `translateY(${Math.min(window.scrollY, 800) * 0.22}px) scale(1.08)`;
    };
    window.addEventListener("scroll", f, { passive: true });
    return () => window.removeEventListener("scroll", f);
  }, [reduced]);
  return (
    <section id="top" className="hero">
      <div className="hero-bg" ref={bg}>
        <Img src={SITE.hero} alt="Adila Hotel exterior" />
        {vid && (
          <video
            className={`hero-vid ${ready ? "ready" : ""}`}
            src={SITE.heroVideo}
            poster={SITE.hero}
            autoPlay muted loop playsInline preload="metadata"
            onCanPlay={() => setReady(true)}
            onError={() => setVid(false)}
            aria-hidden="true"
          />
        )}
      </div>
      <div className="hero-shade" />
      <div className="wrap hero-copy">
        <p className="kicker">{t("Hossana, Ethiopia")}</p>
        <h1>{t("A considered stay in the heart of Hossana.")}</h1>
        <p className="lead">{t("Rooms made for rest, food worth lingering over, and spaces for the moments that matter. Welcome to Adila.")}</p>
        <div className="row">
          <a className="btn gold" href="#book">{t("Check availability")}</a>
          <a className="btn ghost" href="#rooms">{t("Explore rooms")}</a>
        </div>
      </div>
    </section>
  );
}

function Booking() {
  const t = useT();
  const [f, setF] = useState({ cin: "", cout: "", guests: "2 guests", room: "Deluxe Room", name: "", contact: "" });
  const [st, setSt] = useState("idle");
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const today = new Date().toISOString().split("T")[0];
  const msg = `Hello Adila Hotel, I would like to check availability.\nRoom: ${f.room}\nCheck-in: ${f.cin || "flexible"}\nCheck-out: ${f.cout || "flexible"}\nGuests: ${f.guests}`;
  const submit = async (e) => {
    e.preventDefault();
    setSt("sending");
    try {
      const r = await fetch("/api/booking", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...f, "bot-field": e.currentTarget.elements["bot-field"].value }),
      });
      if (!r.ok) throw new Error("bad response");
      setSt("done");
    } catch {
      setSt("error"); // backend unavailable: guest can still use WhatsApp
    }
  };
  return (
    <section id="book" className="book">
      <form className="wrap bookbar" onSubmit={submit}>
        <label>{t("Check-in")}<input type="date" min={today} value={f.cin} onChange={set("cin")} /></label>
        <label>{t("Check-out")}<input type="date" min={f.cin || today} value={f.cout} onChange={set("cout")} /></label>
        <label>{t("Guests")}
          <select value={f.guests} onChange={set("guests")}>
            {["1 guest", "2 guests", "3 guests", "4 guests", "5+ guests"].map((g) => <option key={g} value={g}>{t(g)}</option>)}
          </select>
        </label>
        <label>{t("Room")}
          <select value={f.room} onChange={set("room")}>
            {ROOMS.map((r) => <option key={r.name} value={r.name}>{t(r.name)}</option>)}
          </select>
        </label>
        <button className="btn gold" type="submit" disabled={st === "sending"}>{st === "sending" ? t("Sending…") : t("Check availability")}</button>
        <div className="who">
          <label>{t("Name")}<input value={f.name} onChange={set("name")} required autoComplete="name" /></label>
          <label>{t("Phone or email")}<input value={f.contact} onChange={set("contact")} required autoComplete="tel" /></label>
        </div>
        <input name="bot-field" className="hp" tabIndex="-1" autoComplete="off" aria-hidden="true" defaultValue="" />
        {st === "done" && (
          <p className="ok who-msg" role="status">
            {t("Thank you. We will reply soon.")} <a className="textlink" href={wa(msg)} {...ext}>{t("Book on WhatsApp")}</a>
          </p>
        )}
        {st === "error" && (
          <p className="bad who-msg" role="alert">
            {t("Could not send your message. Please call us or use WhatsApp.")} <a className="textlink" href={wa(msg)} {...ext}>{t("Book on WhatsApp")}</a>
          </p>
        )}
      </form>
    </section>
  );
}

function Welcome() {
  const t = useT();
  return (
    <section className="welcome">
      <div className="wrap split">
        <h2>{t("More than a place to sleep.")}</h2>
        <div>
          <p>{t("Adila Hotel brings accommodation, dining and event experiences together in one convenient destination in Hossana. Whether you are visiting for business, travelling through Ethiopia, or celebrating with family, we plan every detail so your time with us is comfortable and unhurried.")}</p>
          <a className="textlink" href="#contact">{t("Talk to our team")}</a>
        </div>
      </div>
      <div className="wrap perks">
        {PERKS.map((p) => (
          <div key={p.t}>
            <h3>{t(p.t)}</h3>
            <p>{t(p.d)}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

function Rooms() {
  const t = useT();
  const [live, setLive] = useState({});
  useEffect(() => {
    fetch("/api/rooms").then((r) => (r.ok ? r.json() : {})).then(setLive).catch(() => {});
  }, []);
  return (
    <section id="rooms" className="light">
      <div className="wrap">
        <Head title="Rooms designed for comfort." text="Practical, comfortable accommodation for business trips, family visits and longer journeys." />
        <div className="grid3">
          {ROOMS.map((r) => (
            <article className="card" key={r.name}>
              <Img src={r.img} alt={r.name} className="card-img" />
              <div className="card-body">
                <h3>{t(r.name)}</h3>
                <Price value={live[r.name] ?? r.price} />
                <p>{t(r.text)}</p>
                <ul>{r.perks.map((x) => <li key={x}>{t(x)}</li>)}</ul>
                <a className="btn line" href={wa(`Hello Adila Hotel, I would like to book a ${r.name}.`)} {...ext}>{t("Request availability")}</a>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

function Dining() {
  const t = useT();
  return (
    <section id="dining">
      <div className="wrap">
        <Head title="Good food. Easy atmosphere." text="From your first coffee to a late dinner with friends, there is a table for every mood." />
        <div className="grid2">
          {DINING.map((d) => (
            <article className="tile" key={d.name}>
              <Img src={d.img} alt={d.name} />
              <div className="tile-cap">
                <h3>{t(d.name)}</h3>
                <p>{t(d.text)}</p>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

function Events() {
  const t = useT();
  return (
    <section id="events" className="alt">
      <div className="wrap">
        <Head title="Spaces for moments that matter." text="Professional meetings, weddings and celebrations, planned with you from the first call." />
        <div className="grid3">
          {EVENTS.map((e) => (
            <article className="card dark" key={e.name}>
              <Img src={e.img} alt={e.name} className="card-img" />
              <div className="card-body">
                <h3>{t(e.name)}</h3>
                <p>{t(e.text)}</p>
                <a className="btn ghost" href={wa(`Hello Adila Hotel, I would like to enquire about ${e.name.toLowerCase()}.`)} {...ext}>{t("Make an enquiry")}</a>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

function Gallery() {
  const t = useT();
  const cats = ["All", "Rooms", "Dining", "Events"];
  const [cat, setCat] = useState("All");
  const [sel, setSel] = useState(null);
  const items = GALLERY.filter((g) => cat === "All" || g.cat === cat);
  useEffect(() => {
    if (sel === null) return;
    const k = (e) => {
      if (e.key === "Escape") setSel(null);
      if (e.key === "ArrowRight") setSel((s) => (s + 1) % items.length);
      if (e.key === "ArrowLeft") setSel((s) => (s - 1 + items.length) % items.length);
    };
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, [sel, items.length]);
  return (
    <section id="gallery">
      <div className="wrap">
        <Head title="See Adila for yourself." text="Rooms, tables and halls as our guests find them." />
        <div className="tabs" role="tablist">
          {cats.map((c) => (
            <button key={c} role="tab" aria-selected={cat === c} className={cat === c ? "on" : ""} onClick={() => setCat(c)}>{t(c)}</button>
          ))}
        </div>
        <div className="gal">
          {items.map((g, i) => (
            <button key={g.src} className="gal-item" onClick={() => setSel(i)} aria-label={`Open ${g.alt}`}>
              <Img src={g.src} alt={g.alt} />
            </button>
          ))}
        </div>
      </div>
      {sel !== null && items[sel] && (
        <div className="lb" role="dialog" aria-modal="true" aria-label={items[sel].alt} onClick={() => setSel(null)}>
          <button className="lb-x" aria-label="Close">×</button>
          <button className="lb-n prev" aria-label="Previous" onClick={(e) => { e.stopPropagation(); setSel((sel - 1 + items.length) % items.length); }}>‹</button>
          <div onClick={(e) => e.stopPropagation()}>
            <Img src={items[sel].src} alt={items[sel].alt} className="lb-img" />
            <p>{items[sel].alt}</p>
          </div>
          <button className="lb-n next" aria-label="Next" onClick={(e) => { e.stopPropagation(); setSel((sel + 1) % items.length); }}>›</button>
        </div>
      )}
    </section>
  );
}

function Reviews() {
  const t = useT();
  return (
    <section className="alt">
      <div className="wrap center">
        <h2>{t("What guests remember.")}</h2>
        <p className="muted">{t("Verified guest reviews will appear here. Stayed with us? Tell us how it went.")}</p>
        <a className="btn ghost" href={wa("Hello Adila Hotel, I would like to share my feedback.")} {...ext}>{t("Share your stay")}</a>
      </div>
    </section>
  );
}

function Enquiry() {
  const t = useT();
  const [st, setSt] = useState("idle");
  const submit = async (e) => {
    e.preventDefault();
    const form = e.currentTarget;
    setSt("sending");
    try {
      const r = await fetch("/api/enquiry", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(Object.fromEntries(new FormData(form))),
      });
      if (!r.ok) throw new Error("bad response");
      form.reset();
      setSt("done");
    } catch {
      setSt("error");
    }
  };
  return (
    <form className="enq" name="enquiry" method="POST" onSubmit={submit}>
      <h3>{t("Send an enquiry")}</h3>
      <input type="hidden" name="form-name" value="enquiry" />
      <p className="hp"><label>Leave empty<input name="bot-field" tabIndex="-1" autoComplete="off" /></label></p>
      <label>{t("Name")}<input name="name" required autoComplete="name" /></label>
      <label>{t("Phone or email")}<input name="contact" required autoComplete="email" /></label>
      <label>{t("Message")}<textarea name="message" rows="4" required /></label>
      <button className="btn gold" type="submit" disabled={st === "sending"}>{st === "sending" ? t("Sending…") : t("Send message")}</button>
      {st === "done" && <p className="ok" role="status">{t("Thank you. We will reply soon.")}</p>}
      {st === "error" && <p className="bad" role="alert">{t("Could not send your message. Please call us or use WhatsApp.")}</p>}
    </form>
  );
}

function Contact() {
  const t = useT();
  return (
    <section id="contact">
      <div className="wrap split">
        <div>
          <h2>{t("Let's plan your stay.")}</h2>
          <p className="muted">{t("Contact us directly for room availability, current rates, group bookings, meetings and event enquiries.")}</p>
        </div>
        <dl className="info">
          <div><dt>{t("Phone")}</dt><dd><a href={tel}>{SITE.phone}</a></dd></div>
          <div><dt>{t("Email")}</dt><dd><a href={`mailto:${SITE.email}`}>{SITE.email}</a></dd></div>
          <div><dt>{t("Address")}</dt><dd>{t(SITE.city)} ({SITE.plus})</dd></div>
          <div className="row">
            <a className="btn gold" href={tel}>{t("Call the hotel")}</a>
            <a className="btn ghost" href={wa("Hello Adila Hotel, I have a question.")} {...ext}>WhatsApp</a>
            <a className="btn ghost" href={SITE.map} {...ext}>{t("Open in Google Maps")}</a>
          </div>
        </dl>
      </div>
      <div className="wrap contact-grid">
        <Enquiry />
        <iframe className="map" title="Adila Hotel on Google Maps" src={SITE.mapEmbed} loading="lazy" referrerPolicy="no-referrer-when-downgrade" allowFullScreen />
      </div>
    </section>
  );
}

function Footer() {
  const t = useT();
  return (
    <footer className="foot">
      <div className="wrap foot-in">
        <a className="logo" href="#top"><b>Adila</b><small>Hotel, Hossana</small></a>
        <nav aria-label="Footer">{NAV.map((n) => <a key={n.id} href={`#${n.id}`}>{t(n.label)}</a>)}</nav>
        <p>© {new Date().getFullYear()} Adila Hotel. {t("All rights reserved.")}</p>
      </div>
    </footer>
  );
}

export default function App() {
  const [lang, setLang] = useState(() => {
    try { return localStorage.getItem("adila-lang") || "en"; } catch { return "en"; }
  });
  useEffect(() => {
    document.documentElement.lang = lang === "am" ? "am" : "en";
    try { localStorage.setItem("adila-lang", lang); } catch { /* storage unavailable */ }
  }, [lang]);
  const t = (s) => (lang === "am" && AM[s]) || s;
  return (
    <Lang.Provider value={{ lang, setLang }}>
      <Nav />
      <main>
        <Hero />
        <Booking />
        <Welcome />
        <Rooms />
        <Dining />
        <Events />
        <Gallery />
        <Reviews />
        <Contact />
      </main>
      <Footer />
      <a className="fab" href={wa("Hello Adila Hotel, I would like to book a stay.")} {...ext}>{t("Book on WhatsApp")}</a>
    </Lang.Provider>
  );
}
