import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useEffect, useMemo, useRef, useState } from "react";

type Screen = "envelope" | "letter" | "invitation" | "answer";
type Answer = "yes" | "talk";

const letter = `Моя Полечка!\n\nУ меня есть для тебя одно особенное предложение...\n\nЯ хочу пригласить тебя провести эту ночь вместе со мной. Только ты и я. ❤️\n\nКак тебе такая идея?`;
const screens: Screen[] = ["envelope", "letter", "invitation", "answer"];

const messages: Record<Answer, string> = {
  yes: "Тогда я очень жду тебя, моя Полечка! ❤️",
  talk: "Тогда давай всё обсудим, любимая! 💗",
};

function makeSeeds(count: number, offset = 0) {
  return Array.from({ length: count }, (_, i) => ({
    left: ((i * 37 + 13 + offset * 11) % 97) + 1,
    delay: (i * 0.73) % 8,
    duration: 12 + ((i * 7) % 12),
    size: 2 + ((i * 3) % 4),
    drift: ((i * 29) % 100) - 50,
    isHeart: i % 9 === 0,
  }));
}

function Atmosphere() {
  const reduceMotion = useReducedMotion();
  const seeds = useMemo(() => makeSeeds(34), []);
  return (
    <div className="atmosphere" aria-hidden="true">
      <div className="aurora aurora-one" />
      <div className="aurora aurora-two" />
      <div className="grain" />
      {seeds.map((seed, index) => (
        <motion.span
          className={seed.isHeart ? "ambient-particle heart-speck" : "ambient-particle"}
          key={index}
          style={{ left: `${seed.left}%`, width: seed.isHeart ? undefined : seed.size, height: seed.isHeart ? undefined : seed.size }}
          animate={reduceMotion ? undefined : { y: ["108vh", "-12vh"], x: [0, seed.drift, 0], opacity: [0, 0.6, 0.15, 0.7, 0] }}
          transition={{ duration: seed.duration, repeat: Infinity, delay: seed.delay, ease: "linear" }}
        >
          {seed.isHeart ? "♡" : ""}
        </motion.span>
      ))}
    </div>
  );
}

function Seal({ small = false }: { small?: boolean }) {
  return <span className={small ? "seal seal-small" : "seal"} aria-hidden="true">♡</span>;
}

function BackButton({ onClick }: { onClick: () => void }) {
  return (
    <motion.button className="back-button" onClick={onClick} whileHover={{ x: -3 }} whileTap={{ scale: 0.96 }}>
      <span aria-hidden="true">←</span> Назад
    </motion.button>
  );
}

function Envelope({ onOpen }: { onOpen: () => void }) {
  const [opening, setOpening] = useState(false);
  const reduced = useReducedMotion();
  const timer = useRef<number | undefined>(undefined);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  const open = () => {
    if (opening) return;
    setOpening(true);
    timer.current = window.setTimeout(onOpen, reduced ? 180 : 1450);
  };

  return (
    <motion.section className="scene envelope-scene" key="envelope" initial={{ opacity: 0, scale: 0.985 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, y: -18, scale: 0.98 }} transition={{ duration: 0.55 }}>
      <div className="eyebrow"><span /> частное письмо <span /></div>
      <div className={`envelope-wrap ${opening ? "is-opening" : ""}`}>
        <div className="envelope-glow" />
        <div className="envelope-letter" />
        <div className="envelope-back" />
        <div className="envelope-pocket" />
        <div className="envelope-flap" />
        <div className="envelope-front-shine" />
        <div className="envelope-address">
          <span className="address-kicker">С нежностью</span>
          <span className="address-name">Для моей<br />Полечки</span>
          <span className="address-heart">♡</span>
        </div>
        <Seal />
        <span className="envelope-ornament ornament-left" aria-hidden="true">✦</span>
        <span className="envelope-ornament ornament-right" aria-hidden="true">✦</span>
      </div>
      <p className="intro-note">у меня для тебя кое-что особенное</p>
      <motion.button className="primary-button open-button" onClick={open} whileHover={opening ? undefined : { y: -2, boxShadow: "0 12px 36px #c46c8533" }} whileTap={{ scale: 0.98 }} disabled={opening}>
        {opening ? "с любовью…" : "Открыть"} <span aria-hidden="true">{opening ? "♡" : "↗"}</span>
      </motion.button>
      <p className="signature-line">Данил <span>·</span> для Полечки</p>
    </motion.section>
  );
}

function TypedLetter({ onNext }: { onNext: () => void }) {
  const [shown, setShown] = useState(0);
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    if (shown >= letter.length) return;
    const timer = window.setTimeout(() => setShown((value) => Math.min(value + 1, letter.length)), reduceMotion ? 1 : 25);
    return () => window.clearTimeout(timer);
  }, [shown, reduceMotion]);

  return (
    <motion.section className="scene letter-scene" key="letter" initial={{ opacity: 0, y: 22, scale: 0.985 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: -15 }} transition={{ duration: 0.6, ease: "easeOut" }}>
      <div className="paper-card">
        <div className="paper-topline"><span>Небольшое признание</span><span className="paper-date">сегодня · от души</span></div>
        <div className="paper-rule"><span>✦</span></div>
        <p className="typed-copy" aria-live="polite">
          {letter.slice(0, shown)}{shown < letter.length && <span className="type-cursor" aria-hidden="true" />}
        </p>
        <motion.div className="paper-signature" initial={{ opacity: 0 }} animate={{ opacity: shown > letter.length - 8 ? 1 : 0 }} transition={{ duration: 0.8 }}>
          С любовью, <span>Данил</span>
        </motion.div>
        <span className="paper-watermark" aria-hidden="true">♡</span>
      </div>
      <motion.button className="primary-button next-button" onClick={onNext} initial={{ opacity: 0, y: 10 }} animate={{ opacity: shown === letter.length ? 1 : 0, y: shown === letter.length ? 0 : 10, pointerEvents: shown === letter.length ? "auto" : "none" }} transition={{ duration: 0.5 }}>
        К приглашению <span aria-hidden="true">↗</span>
      </motion.button>
    </motion.section>
  );
}

function Invitation({ onNext }: { onNext: () => void }) {
  const details = [
    ["От", "Данила  ♡"],
    ["Для", "моей Полечки"],
    ["Место", "у меня дома"],
    ["Повод", "провести ночь вместе"],
    ["Дата", "договоримся вдвоём"],
  ];
  return (
    <motion.section className="scene invitation-scene" key="invitation" initial={{ opacity: 0, y: 22, scale: 0.98 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, scale: 0.98 }} transition={{ duration: 0.6 }}>
      <article className="invite-card">
        <div className="invite-border" />
        <div className="invite-top"><span>ЛИЧНО И С ЛЮБОВЬЮ</span><span className="invite-number">№ 01</span></div>
        <div className="invite-emblem"><span>♡</span></div>
        <p className="invite-overline">ТЕБЕ ПРИГЛАШЕНИЕ</p>
        <h1 className="invite-title">На одну<br /><em>особенную ночь</em></h1>
        <div className="invite-details">
          {details.map(([label, value]) => (
            <div className="invite-row" key={label}>
              <span>{label}</span><b>{value}</b>
            </div>
          ))}
        </div>
        <div className="invite-bottom"><span>только для тебя</span><Seal small /></div>
        <span className="invite-side-text">D · P</span>
      </article>
      <motion.button className="primary-button next-button" onClick={onNext} whileHover={{ y: -2 }} whileTap={{ scale: 0.98 }}>
        Ну что? <span aria-hidden="true">♡</span>
      </motion.button>
    </motion.section>
  );
}

function HeartBurst({ seed }: { seed: number }) {
  const hearts = useMemo(() => makeSeeds(28, seed), [seed]);
  return (
    <div className="heart-burst" aria-hidden="true">
      {hearts.map((heart, index) => (
        <motion.span
          key={`${seed}-${index}`}
          className="burst-heart"
          initial={{ x: 0, y: 0, scale: 0, rotate: 0, opacity: 0 }}
          animate={{ x: heart.drift * 4.6, y: -170 - (index % 7) * 29, scale: 0.7 + (index % 4) * 0.22, rotate: heart.drift * 1.9, opacity: [0, 1, 1, 0] }}
          transition={{ duration: 1.7 + (index % 5) * 0.18, ease: "easeOut", delay: (index % 6) * 0.035 }}
        >{index % 5 === 0 ? "✦" : "♥"}</motion.span>
      ))}
    </div>
  );
}

function FinalQuestion() {
  const [answer, setAnswer] = useState<Answer | null>(null);
  const [burst, setBurst] = useState(0);
  const reduceMotion = useReducedMotion();

  const respond = (choice: Answer) => {
    setAnswer(choice);
    setBurst((count) => count + 1);
  };

  return (
    <motion.section className="scene answer-scene" key="answer" initial={{ opacity: 0, y: 22 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.6 }}>
      <div className="answer-orbit" aria-hidden="true"><span /><span /><span /></div>
      <div className="answer-icon"><span>♡</span></div>
      <p className="answer-kicker">И ПОСЛЕДНИЙ ВОПРОС</p>
      <h1 className="answer-title">Ну что,<br /><em>моя любимая?</em> <span>❤️</span></h1>
      <p className="answer-subtitle">я уже улыбаюсь, пока жду ответ</p>
      <div className="answer-actions">
        <motion.button className="primary-button answer-yes" onClick={() => respond("yes")} whileHover={{ y: -3, boxShadow: "0 15px 44px #bf607844" }} whileTap={{ scale: 0.97 }}>
          Да, с удовольствием! <span>❤️</span>
        </motion.button>
        <motion.button className="secondary-button" onClick={() => respond("talk")} whileHover={{ y: -2, borderColor: "#d79eaa" }} whileTap={{ scale: 0.98 }}>
          Хочу обсудить <span>💌</span>
        </motion.button>
      </div>
      <AnimatePresence mode="wait">
        {answer && (
          <motion.div className={`answer-message ${answer === "yes" ? "is-yes" : "is-talk"}`} key={answer} initial={{ opacity: 0, y: 12, scale: 0.96 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: -8 }} transition={{ type: "spring", stiffness: 190, damping: 20 }} role="status">
            <span className="answer-message-mark">{answer === "yes" ? "♥" : "✉"}</span>
            {messages[answer]}
          </motion.div>
        )}
      </AnimatePresence>
      {answer === "yes" && burst > 0 && !reduceMotion && <HeartBurst key={burst} seed={burst} />}
      {answer === "talk" && burst > 0 && !reduceMotion && <div className="little-hearts" aria-hidden="true">💗　♡　💌</div>}
    </motion.section>
  );
}

export default function App() {
  const [screen, setScreen] = useState<Screen>("envelope");
  const index = screens.indexOf(screen);

  const goBack = () => {
    setScreen(screens[Math.max(0, index - 1)]);
  };

  return (
    <main className="app-shell">
      <Atmosphere />
      <header className="site-header">
        <a className="monogram" href="#home" onClick={(event) => { event.preventDefault(); setScreen("envelope"); }} aria-label="В начало">D<span>·</span>P</a>
        <div className="header-caption">ТИХОЕ ПРИГЛАШЕНИЕ <span>✦</span> 01 / 01</div>
        <div className="header-heart" aria-hidden="true">♡</div>
      </header>
      <div className="progress-track" aria-label={`Экран ${index + 1} из 4`}>
        {screens.map((item, step) => <span className={step <= index ? "progress-dot is-active" : "progress-dot"} key={item} />)}
      </div>
      <div className="content-wrap">
        {screen !== "envelope" && <BackButton onClick={goBack} />}
        <AnimatePresence mode="wait">
          {screen === "envelope" && <Envelope onOpen={() => setScreen("letter")} />}
          {screen === "letter" && <TypedLetter onNext={() => setScreen("invitation")} />}
          {screen === "invitation" && <Invitation onNext={() => setScreen("answer")} />}
          {screen === "answer" && <FinalQuestion />}
        </AnimatePresence>
      </div>
      <footer className="site-footer"><span>СОЗДАНО С НЕЖНОСТЬЮ</span><span className="footer-heart">♥</span><span>DANIL × POLECHKA</span></footer>
      <div className="edge-light edge-left" aria-hidden="true" />
      <div className="edge-light edge-right" aria-hidden="true" />
    </main>
  );
}
