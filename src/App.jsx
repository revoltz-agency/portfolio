import { useEffect, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import SplitType from 'split-type';
import Lenis from 'lenis';
import { animate, stagger } from 'motion';
import { profile, projects } from './content.js';
import HeroMonolith from './components/HeroMonolith.jsx';

const reveal = { hidden: { opacity: 0, y: 20 }, show: { opacity: 1, y: 0 } };
const external = { target: '_blank', rel: 'noopener noreferrer' };

function useSmoothScroll() {
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const lenis = new Lenis({ autoRaf: true, duration: 1.05, smoothWheel: true });
    return () => lenis.destroy();
  }, []);
}

function WordHeadline() {
  const title = useRef(null);
  useEffect(() => {
    if (!title.current || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const split = new SplitType(title.current, { types: 'words' });
    const words = split.words;
    // Keep the heading readable before JS runs; only the split words animate.
    const controls = animate(words, { opacity: [0, 1], y: [24, 0] }, { duration: .55, delay: stagger(.11), ease: 'easeOut' });
    return () => { controls.stop(); split.revert(); };
  }, []);
  return <h1 ref={title}>LAKSHYA<br /><span>GUPTA.</span></h1>;
}

function SocialLinks({ className = '' }) {
  return <div className={`socials ${className}`} aria-label="Social profiles">{profile.socials.map(({ label, url }) => url ? <a key={label} href={url} {...external} aria-label={`${label}, opens in a new tab`}>{label}<span aria-hidden="true">↗</span></a> : <span key={label} className="placeholder-link" title={`Add your ${label} URL in src/content.js`}>{label} <small>[ADD LINK]</small></span>)}</div>;
}

function Section({ id, number, label, children, className = '' }) {
  const reduced = useReducedMotion();
  return <motion.section id={id} className={`section ${className}`} initial={reduced ? false : 'hidden'} whileInView="show" viewport={{ once: true, amount: .15 }} transition={{ duration: .42, ease: 'easeOut' }} variants={reveal}><div className="section-label"><span>{number} / {label}</span><span className="section-line" /></div>{children}</motion.section>;
}

function ProjectCard({ project }) {
  const reduced = useReducedMotion();
  return <motion.article className="project-card" whileHover={reduced ? undefined : { y: -5 }} whileTap={reduced ? undefined : { scale: .995 }} transition={{ type: 'spring', stiffness: 380, damping: 30 }}>
    <div className="project-media">{project.image ? <img src={project.image} alt={`${project.name} product screenshot`} loading="lazy" decoding="async" /> : <div className="image-placeholder" aria-label={`Screenshot placeholder for ${project.name}`}><span>IMAGE SLOT / {project.number}</span><strong>{project.name}</strong><span>[ADD OWN SCREENSHOT]</span></div>}</div>
    <div className="project-copy"><div className="project-meta"><span>{project.number} // {project.type}</span><span className="project-arrow" aria-hidden="true">↗</span></div><h3>{project.name}</h3><p>{project.description}</p><div className="project-bottom"><div className="tags">{project.tags.map(tag => <span key={tag}>{tag}</span>)}</div><a href={project.url} {...external} aria-label={`Visit ${project.name}, opens in a new tab`}>VISIT PROJECT <span aria-hidden="true">↗</span></a></div></div>
  </motion.article>;
}

function Contact() {
  const [copied, setCopied] = useState(false);
  const timer = useRef();
  useEffect(() => () => clearTimeout(timer.current), []);
  const copy = async () => {
    if (!profile.email) return;
    try { await navigator.clipboard.writeText(profile.email); setCopied(true); clearTimeout(timer.current); timer.current = setTimeout(() => setCopied(false), 2200); }
    catch { window.location.href = `mailto:${profile.email}`; }
  };
  return <Section id="contact" number="05" label="CONTACT" className="contact"><div className="contact-grid"><div><p className="mini-label">// OPEN CHANNEL</p><h2>HAVE A<br /><span>MISSION?</span></h2></div><div className="contact-right"><p>Have a project, an idea, or a problem worth solving? I’d like to hear about it.</p><button className="email-button" type="button" onClick={copy} disabled={!profile.email} aria-label={profile.email ? `Copy ${profile.email}` : 'Add your email in src/content.js to enable copy'}>{profile.email ? (copied ? 'EMAIL COPIED' : 'COPY EMAIL') : '[ADD YOUR EMAIL]'} <span aria-hidden="true">↗</span></button><SocialLinks /></div></div><footer><span>© {new Date().getFullYear()} LAKSHYA GUPTA</span><span>BUILT WITH INTENT // INDIA</span><a href="#top">BACK TO TOP ↑</a></footer></Section>;
}

export default function App() {
  useSmoothScroll();
  const reduced = useReducedMotion();
  return <><a className="skip-link" href="#main">Skip to content</a><header className="site-header" id="top"><a className="brand" href="#top" aria-label="Lakshya Gupta, home"><span className="brand-glyph">LG</span><span>LAKSHYA<span className="accent">.</span></span></a><nav aria-label="Main navigation"><a href="#about">ABOUT</a><a href="#projects">PROJECTS</a><a href="#contact">CONTACT</a></nav><span className="header-index">PORTFOLIO / 2026</span></header>
    <main id="main"><section className="hero" aria-labelledby="hero-title"><div className="hero-grid" aria-hidden="true"/><div className="hero-copy"><motion.p className="mini-label" initial={reduced ? false : { opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: .25 }}>// AGENT PROFILE — FOUNDER / 001</motion.p><div id="hero-title"><WordHeadline /></div><motion.p className="tagline" initial={reduced ? false : { opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: .35, duration: .35 }}>{profile.tagline}</motion.p><motion.div className="hero-details" initial={reduced ? false : { opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: .55, duration: .3 }}><span><b>BASED IN</b>{profile.location}</span><span><b>ROLE</b>Founder, Revoltz</span></motion.div><motion.div className="hero-actions" initial={reduced ? false : { opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: .65, duration: .3 }}><a className="primary-link" href="#projects">EXPLORE WORK <span aria-hidden="true">↗</span></a><SocialLinks /></motion.div></div><div className="hero-art"><div className="art-label top-left">FIG 01 / ORIGINAL FORM</div><div className="art-label top-right">ROTATION: ACTIVE</div><HeroMonolith /><div className="art-crosshair" aria-hidden="true">+</div><div className="art-label bottom-left">REVOLTZ // INDIA</div><div className="art-label bottom-right">SCROLL TO DISCOVER ↓</div></div></section>
      <Section id="about" number="02" label="ABOUT"><div className="about-grid"><h2>BUILT FROM<br /><span>CURIOSITY.</span></h2><div className="about-copy"><p>{profile.bio}</p><p>I’m most interested in work that leaves the screen and changes how someone runs their day.</p><a href="https://revoltz.cc/" {...external} className="underlined-link">MORE ABOUT REVOLTZ ↗</a></div></div></Section>
      <Section id="projects" number="03" label="SELECTED PROJECTS" className="projects"><div className="projects-heading"><h2>WORK IN<br /><span>THE FIELD.</span></h2><p>Four builds. Different problems. The same focus on making something genuinely useful.</p></div><div className="project-grid">{projects.map(project => <ProjectCard key={project.number} project={project} />)}</div></Section>
      <Section id="currently" number="04" label="LIVE STATUS" className="currently"><span className="status-dot" aria-hidden="true"/><span className="status-title">CURRENTLY / ACTIVE</span><p>{profile.currently}</p><span className="status-end">● SYSTEM ONLINE</span></Section>
      <Contact /></main></>;
}

