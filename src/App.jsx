import { useEffect, useRef, useState } from 'react';
import { profile, projects } from './content.js';
import DeskScene from './components/DeskScene.jsx';
const speakerIcon = <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><path d="M4 9v6h4l5 4V5L8 9H4Z" /><path d="M17 9a4 4 0 0 1 0 6M19 6a8 8 0 0 1 0 12" /></svg>;

const external = { target: '_blank', rel: 'noopener noreferrer' };
const arrow = <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14m-6-6 6 6-6 6" /></svg>;
const githubIcon = <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><path d="M8 19c-4-1.2-6-4.2-6-8a10 10 0 0 1 10-10 10 10 0 0 1 10 10c0 3.8-2 6.8-6 8v-3.3a2.7 2.7 0 0 0-.8-2.1c2.7-.3 4.6-1.2 4.6-4.3 0-1-.3-1.9-1-2.6.1-.9 0-1.7-.3-2.5-1.2.1-2.1.6-2.8 1.3a10.5 10.5 0 0 0-7.4 0c-.7-.7-1.6-1.2-2.8-1.3-.3.8-.4 1.6-.3 2.5-.7.7-1 1.6-1 2.6 0 3.1 1.9 4 4.6 4.3a2.7 2.7 0 0 0-.8 2.1V19" /><path d="M8 17c-2 .4-2.7-.6-3.5-1.5" /></svg>;

function SoundToggle({ soundOn, toggleSound, placement }) {
  return <button className={`sound-toggle ${placement === 'game' ? 'game-sound-toggle' : ''}`} type="button" onClick={toggleSound} aria-pressed={soundOn} aria-label={soundOn ? 'Mute game sound' : 'Enable game sound'}>{speakerIcon}<span>{soundOn ? 'Sound on' : 'Sound off'}</span></button>;
}

function GamePreview() {
  return <svg className="game-preview" viewBox="0 0 240 120" shapeRendering="crispEdges" aria-hidden="true">
    <rect width="240" height="120" fill="#19232b" />
    <path fill="#293844" d="M12 15h3v3h-3zm33 11h3v3h-3zm163 7h3v3h-3zm-40-22h3v3h-3zm-57 17h2v2h-2z" />
    <rect x="0" y="105" width="240" height="2" fill="#ac6765" /><rect x="0" y="107" width="240" height="13" fill="#30232a" />
    <rect x="48" y="26" width="34" height="28" fill="#c4ab90" /><rect x="51" y="29" width="28" height="21" fill="#344149" />
    <rect x="54" y="32" width="9" height="8" fill="#a7b4aa" /><rect x="67" y="32" width="9" height="8" fill="#a7b4aa" /><rect x="58" y="44" width="18" height="3" fill="#d4b592" />
    <rect x="46" y="23" width="38" height="3" fill="#8f7566" />
    <rect x="165" y="51" width="34" height="28" fill="#c4ab90" /><rect x="168" y="54" width="28" height="21" fill="#344149" />
    <rect x="171" y="57" width="9" height="8" fill="#a7b4aa" /><rect x="184" y="57" width="9" height="8" fill="#a7b4aa" /><rect x="175" y="69" width="18" height="3" fill="#d4b592" />
    <rect x="163" y="48" width="38" height="3" fill="#8f7566" />
    <rect x="104" y="80" width="53" height="25" fill="#866e62" /><rect x="108" y="83" width="45" height="18" fill="#c2a68a" />
    <rect x="113" y="86" width="35" height="12" fill="#283b3d" /><rect x="120" y="90" width="5" height="4" fill="#9bcbb3" /><rect x="137" y="90" width="5" height="4" fill="#9bcbb3" />
    <rect x="99" y="85" width="5" height="13" fill="#ad8975" /><rect x="157" y="85" width="5" height="13" fill="#ad8975" />
  </svg>;
}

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

function PlaySection({ soundOn, toggleSound }) {
  const [Game, setGame] = useState(null);
  const [loading, setLoading] = useState(false);
  async function load() {
    if (loading || Game) return;
    setLoading(true);
    try { const module = await import('./components/SaveTheReels.jsx'); setGame(() => module.default); }
    catch { setLoading(false); }
  }
  return <section className="play" id="play"><div className="section-heading"><h2>Play</h2><span>03 / A LITTLE DETOUR</span></div><div className="play-intro-row"><p className="play-intro">A tiny game about why ReelKeep exists.</p><SoundToggle soundOn={soundOn} toggleSound={toggleSound} placement="game" /></div>
    {Game ? <Game soundOn={soundOn} autoStart /> : <button className="game-poster" type="button" onClick={load} disabled={loading} aria-label="Start Save the Reels game"><GamePreview /><strong>Save the Reels</strong><span>{loading ? 'Loading…' : 'Click to play ↗'}</span></button>}
  </section>;
}

export default function App() {
  const [soundOn, setSoundOn] = useState(() => { try { return localStorage.getItem('reelkeep-sound') === 'on'; } catch { return false; } });
  function toggleSound() { setSoundOn(previous => { const next = !previous; try { localStorage.setItem('reelkeep-sound', next ? 'on' : 'off'); } catch { /* Storage may be disabled. */ } return next; }); }
  return <><a className="skip-link" href="#main">Skip to content</a><main id="main" className="page">
    <div className="banner"><DeskScene /></div>
    <header className="identity">
      {profile.avatar && <img className="avatar" src={profile.avatar} alt="Lakshya Gupta" />}
      <div className="identity-top"><div><h1>{profile.name}</h1><p className="location"><span aria-hidden="true">⌁</span> {profile.location}</p></div><div className="profile-actions"><Socials /><SoundToggle soundOn={soundOn} toggleSound={toggleSound} /></div></div>
      <p className="tagline">{profile.tagline}</p>
      <p className="bio">{profile.bio}</p>
    </header>
    <section className="work" id="work"><div className="section-heading"><h2>Work</h2><span>01 / SELECTED</span></div><div className="project-list">{projects.map(project => <ProjectCard key={project.number} project={project} />)}</div></section>
    <section className="featured" aria-labelledby="featured-title"><div className="section-heading"><h2 id="featured-title">Featured project</h2><span>02 / DEEPER LOOK</span></div><div className="feature-card"><div className="feature-top"><span>REELKEEP</span><span>ARCHIVE / 001</span></div><h3>Good work deserves<br />to stay found.</h3><p>Studios can lose client files when a video archive expires. ReelKeep tracks each archive’s end date and warns the team before deletion, giving them time to keep what matters.</p><a className="text-link" href={projects[3].url} {...external}>Explore ReelKeep {arrow}</a></div></section>
    <div className="scenic" aria-label="Night skyline"><DeskScene compact /><p>Shipping small products, every day.</p></div>
    <PlaySection soundOn={soundOn} toggleSound={toggleSound} />
    <Contact />
    <footer><span>© {new Date().getFullYear()} Lakshya Gupta</span><a href="#main">Back to top ↑</a></footer>
  </main></>;
}
