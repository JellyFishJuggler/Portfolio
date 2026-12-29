import { ExternalLink, MediaFigure, Reveal } from "../ui";
import { ArchitectureDiagram } from "./ArchitectureDiagram";
import { MarkTile } from "./MarkTile";
import { MetricTiles } from "./MetricTiles";
import styles from "./PitchDeck.module.css";

const KICKERS = {
  problem: "Problem",
  solution: "Solution",
  architecture: "Architecture",
  shots: "Product",
  numbers: "Key numbers",
  decisions: "Hard decisions",
  limitations: "Limitations",
  links: "Links",
};

const LINK_DEFS = [
  ["github", "GitHub"],
  ["demo", "Live Demo"],
  ["api", "Backend API"],
  ["video", "Video Demo"],
  ["report", "Report"],
];

const pad2 = (n) => String(n).padStart(2, "0");

function Kicker({ index, label }) {
  return (
    <p className={styles.kicker}>
      {pad2(index + 1)} · {label}
    </p>
  );
}

function Heading({ children }) {
  return <h2 className={styles.heading}>{children}</h2>;
}

function HookSlide({ project, slide }) {
  const { meta } = project;

  return (
    <section className={`${styles.slide} ${styles.hookSlide}`} aria-label={project.title}>
      <p className={styles.kicker}>
        {project.category}
        {meta?.status ? ` · ${meta.status}` : ""}
      </p>
      <h1 className={styles.title}>{project.title}</h1>
      <p className={styles.hookLine}>{slide.heading}</p>

      <div className={styles.cover}>
        {project.hero ? (
          <MediaFigure src={project.hero} alt={`${project.title} — ${project.category}`} eager />
        ) : (
          <MarkTile mark={project.mark} />
        )}
      </div>

      {slide.body && <p className={styles.body}>{slide.body}</p>}

      {meta?.role && (
        <p className={styles.metaLine}>
          <span className={styles.metaLabel}>Role </span>
          {meta.role}
        </p>
      )}
      {project.stack?.length > 0 && (
        <p className={styles.metaLine}>
          <span className={styles.metaLabel}>Stack </span>
          {project.stack.join(" · ")}
        </p>
      )}
    </section>
  );
}

function TextSlide({ slide, index }) {
  return (
    <section className={styles.slide} aria-label={KICKERS[slide.kind] ?? slide.kind}>
      <Kicker index={index} label={KICKERS[slide.kind] ?? slide.kind} />
      <Heading>{slide.heading}</Heading>
      {slide.body && <p className={styles.body}>{slide.body}</p>}
    </section>
  );
}

function ArchitectureSlide({ slide, index }) {
  return (
    <section className={styles.slide} aria-label="Architecture">
      <Kicker index={index} label="Architecture" />
      <Heading>{slide.heading}</Heading>
      <div className={styles.diagram}>
        <ArchitectureDiagram nodes={slide.nodes} />
      </div>
      {slide.body && <p className={styles.body}>{slide.body}</p>}
    </section>
  );
}

function ShotsSlide({ project, slide, index }) {
  return (
    <section className={styles.slide} aria-label="Product screenshots">
      <Kicker index={index} label="Product" />
      <Heading>{slide.heading}</Heading>
      {/* Plain <img> at natural aspect: the frame hugs the screenshot
          exactly, with no fixed-ratio container and no empty side bars. */}
      <div className={styles.shotsGrid}>
        {project.shots.map((shot) => (
          <img
            key={shot.src}
            className={styles.shotImg}
            src={shot.src}
            alt={shot.alt}
            loading="lazy"
            decoding="async"
          />
        ))}
      </div>
      {slide.body && <p className={styles.body}>{slide.body}</p>}
    </section>
  );
}

function NumbersSlide({ project, slide, index }) {
  return (
    <section className={styles.slide} aria-label="Key numbers">
      <Kicker index={index} label="Key numbers" />
      <Heading>{slide.heading}</Heading>
      <div className={styles.metricsWrap}>
        <MetricTiles items={slide.items ?? project.metrics} />
      </div>
      {slide.note && <p className={styles.note}>{slide.note}</p>}
    </section>
  );
}

function DecisionsSlide({ slide, index }) {
  return (
    <section className={styles.slide} aria-label="Hard decisions">
      <Kicker index={index} label="Hard decisions" />
      <Heading>{slide.heading}</Heading>
      <ol className={styles.decisions}>
        {(slide.items ?? []).map((item, i) => (
          <li className={styles.decision} key={item.label ?? i}>
            <span className={styles.decisionNum}>{pad2(i + 1)}</span>
            <div>
              <span className={styles.decisionLabel}>{item.label}</span>
              <p className={styles.decisionBody}>{item.body}</p>
            </div>
          </li>
        ))}
      </ol>
      {slide.note && <p className={styles.note}>{slide.note}</p>}
    </section>
  );
}

function LinksSlide({ project, slide, index }) {
  const links = LINK_DEFS.filter(([key]) => project.links?.[key]);

  return (
    <section className={styles.slide} aria-label="Links">
      <Kicker index={index} label="Links" />
      <Heading>{slide.heading}</Heading>
      {slide.body && <p className={styles.body}>{slide.body}</p>}
      {links.length > 0 && (
        <ul className={styles.linksList}>
          {links.map(([key, label]) => (
            <li key={key}>
              <ExternalLink href={project.links[key]} size={14}>
                {label}
              </ExternalLink>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

function renderSlide(project, slide, index) {
  switch (slide.kind) {
    case "hook":
      return <HookSlide project={project} slide={slide} />;
    case "architecture":
      return <ArchitectureSlide slide={slide} index={index} />;
    case "shots":
      return <ShotsSlide project={project} slide={slide} index={index} />;
    case "numbers":
      return <NumbersSlide project={project} slide={slide} index={index} />;
    case "decisions":
      return <DecisionsSlide slide={slide} index={index} />;
    case "links":
      return <LinksSlide project={project} slide={slide} index={index} />;
    default:
      return <TextSlide slide={slide} index={index} />;
  }
}

/**
 * A case study as a short pitch deck: a vertical sequence of slides, one
 * idea each — hook, problem, solution, architecture, product shots (only
 * when image files exist), key numbers, hard decisions, limitations,
 * links. Each slide reveals on scroll via the shared Reveal (which
 * stands down entirely under prefers-reduced-motion).
 *
 * @param {object} props
 * @param {object} props.project - one entry from data/projects, with `slides`.
 */
export function PitchDeck({ project }) {
  const slides = (project.slides ?? []).filter(
    (slide) => slide.kind !== "shots" || (project.shots?.length ?? 0) > 0,
  );

  if (slides.length === 0) return null;

  return (
    <div className={styles.deck}>
      {slides.map((slide, i) => (
        <Reveal key={slide.kind} group={i === 0 ? 0 : undefined}>
          {renderSlide(project, slide, i)}
        </Reveal>
      ))}
    </div>
  );
}

export default PitchDeck;
