import { useEffect, useRef, useState } from 'react';
import { profile, projects } from './content.js';
import DeskScene from './components/DeskScene.jsx';
const speakerIcon = <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9H4zM17 9l4 6m0-6-4 6" /></svg>;

const external = { target: '_blank', rel: 'noopener noreferrer' };
const arrow = <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14m-6-6 6 6-6 6" /></svg>;
const githubIcon = <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 19c-4 1-4-2-6-2m12 4v-3.2a3 3 0 0 0-.8-2.3c2.7-.3 5.5-1.3 5.5-6a4.7 4.7 0 0 0-1.3-3.3 4.4 4.4 0 0 0-.1-3.2s-1.1-.3-3.4 1.3a12 12 0 0 0-6.2 0C6.4 2.7 5.3 3 5.3 3a4.4 4.4 0 0 0-.1 3.2A4.7 4.7 0 0 0 4 9.5c0 4.7 2.8 5.7 5.5 6a3 3 0 0 0-.8 2.3V21" /></svg>;

function Socials() {
  const links = profile.socials.filter(item => item.url);
  if (!links.length) return null;
  return <div className="socials" aria-label="Social links">{links.map(item => <a key={item.label} href={item.url} {...external} aria-label={`${item.label}, opens in a new tab`}>{item.label === 'GitHub' ? githubIcon : item.label}<span>{item.label}</span></a>)}</div>;
}

function ProjectCard({ project }) {
  return <article className="project-card">
    {project.image && <img className="project-image" src={project.image} alt={`${project.name} screenshot`} loading="lazy" decoding="async" />}
    <div className="card-top"><span className="card-kind">{project.type}</span><span className="card-number">{project.number}</span></div>
    <h3>{project.name}</h3><p>{project.description}</p>
    <a className="text-link" href={project.url} {...external} aria-label={`Explore ${project.name}, opens in a new tab`}>Explore project {arrow}</a>
  </article>;
}

function Contact() {
  const [copied, setCopied] = useState(false);
  const timer = useRef();
  useEffect(() => () => clearTimeout(timer.current), []);
  async function copy() {
    try { await navigator.clipboard.writeText(profile.email); setCopied(true); clearTimeout(timer.current); timer.current = setTimeout(() => setCopied(false), 1800); }
    catch { window.location.href = `mailto:${profile.email}`; }
  }
  return <section className="contact" id="contact"><div className="section-heading"><h2>Say hello</h2><span>04 / CONTACT</span></div><p>Have something in mind? I’d love to hear about it.</p><div className="contact-actions"><button type="button" onClick={copy} aria-label={`Copy ${profile.email}`}>{copied ? 'Copied!' : profile.email}<span aria-hidden="true">{copied ? '✓' : 'Copy'}</span></button><Socials /></div></section>;
}

function PlaySection({ soundOn }) {
  const [Game, setGame] = useState(null);
  const [loading, setLoading] = useState(false);
  async function load() {
    if (loading || Game) return;
    setLoading(true);
    try { const module = await import('./components/SaveTheReels.jsx'); setGame(() => module.default); }
    catch { setLoading(false); }
  }
  return <section className="play" id="play"><div className="section-heading"><h2>Play</h2><span>03 / A LITTLE DETOUR</span></div><p className="play-intro">A tiny game about why ReelKeep exists.</p>
    {Game ? <Game soundOn={soundOn} autoStart /> : <button className="game-poster" type="button" onClick={load} disabled={loading} aria-label="Start Save the Reels game"><span className="poster-reel" aria-hidden="true">▣</span><strong>Save the Reels</strong><span>{loading ? 'Loading…' : 'Click or tap to start ↗'}</span></button>}
  </section>;
}

export default function App() {
  const [soundOn, setSoundOn] = useState(() => { try { return localStorage.getItem('reelkeep-sound') === 'on'; } catch { return false; } });
  function toggleSound() { setSoundOn(previous => { const next = !previous; try { localStorage.setItem('reelkeep-sound', next ? 'on' : 'off'); } catch { /* Storage may be disabled. */ } return next; }); }
  return <><a className="skip-link" href="#main">Skip to content</a><main id="main" className="page">
    <div className="banner"><DeskScene /></div>
    <header className="identity">
      {profile.avatar && <img className="avatar" src={profile.avatar} alt="Lakshya Gupta" />}
      <div className="identity-top"><div><h1>{profile.name}</h1><p className="location"><span aria-hidden="true">⌁</span> {profile.location}</p></div><div className="profile-actions"><Socials /><button className="sound-toggle" type="button" onClick={toggleSound} aria-pressed={soundOn} aria-label={soundOn ? 'Mute game sound' : 'Enable game sound'}>{speakerIcon}<span>{soundOn ? 'Sound on' : 'Sound off'}</span></button></div></div>
      <p className="tagline">{profile.tagline}</p>
    </header>
    <section className="work" id="work"><div className="section-heading"><h2>Work</h2><span>01 / SELECTED</span></div><div className="project-list">{projects.map(project => <ProjectCard key={project.number} project={project} />)}</div></section>
    <section className="featured" aria-labelledby="featured-title"><div className="section-heading"><h2 id="featured-title">Featured project</h2><span>02 / DEEPER LOOK</span></div><div className="feature-card"><div className="feature-top"><span>REELKEEP</span><span>ARCHIVE / 001</span></div><h3>Good work deserves<br />to stay found.</h3><p>Studios can lose client files when a video archive expires. ReelKeep tracks each archive’s end date and warns the team before deletion, giving them time to keep what matters.</p><a className="text-link" href={projects[3].url} {...external}>Explore ReelKeep {arrow}</a></div></section>
    <div className="scenic" aria-label="Night skyline"><DeskScene compact /><p>Shipping small products, every day.</p></div>
    <PlaySection soundOn={soundOn} />
    <Contact />
    <footer><span>© {new Date().getFullYear()} Lakshya Gupta</span><a href="#main">Back to top ↑</a></footer>
  </main></>;
}
