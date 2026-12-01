import { useCallback, useEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';

const VIDEO_URL = 'https://youtu.be/9KrFn-5hjgE';

function useTypewriter(text: string, speed = 38, startDelay = 600) {
  const [length, setLength] = useState(0);
  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) { setLength(text.length); return; }
    let interval: ReturnType<typeof setInterval>;
    const timer = setTimeout(() => { interval = setInterval(() => setLength(n => { if (n >= text.length) { clearInterval(interval); return n; } return n + 1; }), speed); }, startDelay);
    return () => { clearTimeout(timer); clearInterval(interval); };
  }, [text, speed, startDelay]);
  return { displayed: text.slice(0, length), done: length >= text.length };
}

function App() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const targetTime = useRef(0);
  const seeking = useRef(false);
  const [menu, setMenu] = useState(false);
  const [error, setError] = useState(false);
  const [copied, setCopied] = useState(false);
  const [copyFailed, setCopyFailed] = useState(false);
  const [panel, setPanel] = useState<'about' | 'practice' | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const { displayed, done } = useTypewriter('I’m Ivana, a communication arts student exploring how ideas become images, stories, and connections. Come take a look.');

  // Keep one seek in flight; apply the latest cursor target when it completes.
  const seekLatest = useCallback(() => {
    const video = videoRef.current;
    if (!video || !Number.isFinite(video.duration) || video.duration <= 0) return;
    if (Math.abs(video.currentTime - targetTime.current) <= 0.03) {
      seeking.current = false;
      return;
    }
    seeking.current = true;
    try { video.currentTime = targetTime.current; }
    catch { seeking.current = false; }
  }, []);

  useEffect(() => {
    if (menu || panel) return;
    let previous: number | null = null;
    const scrub = (x: number) => {
      const delta = previous === null ? 0 : x - previous;
      previous = x;
      const video = videoRef.current;
      if (!video || !Number.isFinite(video.duration) || video.duration <= 0) return;
      targetTime.current = Math.max(0, Math.min(video.duration - 0.001,
        targetTime.current + (delta / innerWidth) * 0.8 * video.duration));
      if (!seeking.current) seekLatest();
    };
    const move = (event: MouseEvent) => scrub(event.clientX);
    const reset = () => { previous = null; };
    const start = (event: TouchEvent) => { previous = event.touches[0]?.clientX ?? null; };
    const touch = (event: TouchEvent) => { if (event.touches[0]) scrub(event.touches[0].clientX); };
    window.addEventListener('mousemove', move, { passive: true });
    document.documentElement.addEventListener('mouseleave', reset);
    window.addEventListener('blur', reset);
    window.addEventListener('touchstart', start, { passive: true });
    window.addEventListener('touchmove', touch, { passive: true });
    window.addEventListener('touchend', reset);
    window.addEventListener('touchcancel', reset);
    return () => {
      window.removeEventListener('mousemove', move);
      document.documentElement.removeEventListener('mouseleave', reset);
      window.removeEventListener('blur', reset);
      window.removeEventListener('touchstart', start);
      window.removeEventListener('touchmove', touch);
      window.removeEventListener('touchend', reset);
      window.removeEventListener('touchcancel', reset);
    };
  }, [menu, panel, seekLatest]);

  useEffect(() => {
    if (panel) dialog.current?.showModal();
    else dialog.current?.close();
  }, [panel]);
  useEffect(() => {
    const escape = (event: KeyboardEvent) => { if (event.key === 'Escape') setMenu(false); };
    window.addEventListener('keydown', escape);
    return () => window.removeEventListener('keydown', escape);
  }, []);
  const show = (next: 'about' | 'practice') => { setMenu(false); setPanel(next); };
  const copy = async () => { try { await navigator.clipboard.writeText(location.href); setCopied(true); setCopyFailed(false); setTimeout(() => setCopied(false), 2200); } catch { setCopyFailed(true); } };
  const links = <><a href={VIDEO_URL} target="_blank" rel="noreferrer" onClick={() => setMenu(false)}>Film</a><span>, </span><button onClick={() => show('about')}>About</button><span>, </span><button onClick={() => show('practice')}>Practice</button></>;

  return <>
    <div className="video-background" aria-hidden="true">
      <video ref={videoRef} src="/hero-video.mp4" muted playsInline preload="auto"
        onSeeked={seekLatest}
        onLoadedMetadata={() => { targetTime.current = videoRef.current?.currentTime || 0; seeking.current = false; }}
        onError={() => setError(true)} />
    </div>
    <div className="shade" />
    <header className="fixed inset-x-0 top-0 z-30 flex items-center justify-between px-5 py-4 sm:px-8 sm:py-5">
      <a className="logo" href="#home" aria-label="Ivana home">Ivana<span className="star" aria-hidden="true">✳︎</span></a>
      <nav className="desktop-nav" aria-label="Main navigation">{links}</nav>
      <button className="desktop-cta" onClick={copy}>{copied ? 'Link copied' : 'Share portfolio'}</button>
      <button className={`hamburger ${menu ? 'open' : ''}`} aria-label={menu ? 'Close menu' : 'Open menu'} aria-expanded={menu} aria-controls="mobile-menu" onClick={() => setMenu(!menu)}><span/><span/><span/></button>
    </header>
    <nav id="mobile-menu" aria-label="Mobile navigation" className={`mobile-menu ${menu ? 'visible' : ''}`} inert={!menu}>{links}<button onClick={copy}>{copied ? 'Link copied' : 'Share portfolio'}</button></nav>
    <main id="home" className="hero">
      <div className="hero-content">
        <p className="intro">A curious eye. An open mind.<br/>A story waiting to be told.</p>
        <h1 className="sr-only">Ivana — Communication Arts Portfolio</h1>
        <p className="typewriter" aria-label="I’m Ivana, a communication arts student exploring how ideas become images, stories, and connections. Come take a look."><span aria-hidden="true">{displayed}{!done && <span className="cursor"/>}</span></p>
        <div className="actions">
          <a className="pill" href={VIDEO_URL} target="_blank" rel="noreferrer">Watch the film</a>
          <button className="pill" onClick={() => show('about')}>A little about me</button>
          <button className="pill" onClick={() => show('practice')}>Explore my practice</button>
          <button className="pill outline" onClick={copy}>{copied ? 'Copied to clipboard' : 'Share this portfolio'}<svg aria-hidden="true" width="12" height="12" viewBox="0 0 16 16" fill="none" stroke="currentColor"><rect x="5" y="5" width="9" height="9" rx="1"/><path d="M11 3V2H2v9h1"/></svg></button>
        </div>
        <p className="feedback" role="status">{copyFailed ? 'Copy the address from your browser to share this portfolio.' : error ? 'Video unavailable here. You can still watch the film on YouTube.' : ''}</p>
      </div>
    </main>
    <footer><span>Communication Arts · Student Portfolio</span><span className="scrub-hint">Move your cursor. Explore the frame.</span></footer>
    <dialog ref={dialog} onCancel={() => setPanel(null)} onClick={event => { if (event.target === dialog.current) setPanel(null); }}>
      <div className="dialog-content"><button className="close" onClick={() => setPanel(null)} aria-label="Close dialog">×</button><p className="eyebrow">Ivana / {panel === 'about' ? 'About' : 'Practice'}</p><h2>{panel === 'about' ? 'Learning to see. Finding my voice.' : 'Ideas, made visible.'}</h2><p>{panel === 'about' ? 'I’m Ivana, a communication arts student. This portfolio is a space to explore visual storytelling and the ways we connect through images, words, and moving pictures.' : 'My practice is a work in progress: asking questions, experimenting with visual language, and exploring how a story changes with the way it is told.'}</p><a className="pill" href={VIDEO_URL} target="_blank" rel="noreferrer">Watch the film</a></div>
    </dialog>
  </>;
}

createRoot(document.getElementById('root')!).render(<App />);
