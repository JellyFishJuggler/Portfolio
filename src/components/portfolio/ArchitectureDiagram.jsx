import { m, useReducedMotion } from "framer-motion";
import { cx } from "../../utils/cx";
import styles from "./ArchitectureDiagram.module.css";

/* Stagger fade-up when the slide scrolls into view. The shared Reveal
   already stands down under prefers-reduced-motion; useReducedMotion
   here keeps the steps themselves from starting hidden in that case. */
const list = {
  hidden: {},
  show: { transition: { staggerChildren: 0.06 } },
};

const step = {
  hidden: { opacity: 0, y: 10 },
  show: { opacity: 1, y: 0, transition: { duration: 0.35, ease: [0.22, 1, 0.36, 1] } },
};

const pad2 = (n) => String(n).padStart(2, "0");

function StepContent({ node, index }) {
  return (
    <>
      <span className={cx(styles.marker, node.active && styles.markerActive)}>
        {pad2(index + 1)}
      </span>
      <div className={styles.text}>
        <span className={styles.title}>{node.title}</span>
        {node.sub && <span className={styles.sub}>{node.sub}</span>}
      </div>
    </>
  );
}

/**
 * Minimal Pipeline Rail: numbered markers on a continuous 1px line,
 * titles and tech detail beneath. No boxes, no arrows, no backdrop —
 * the rail sits directly on the page canvas. One step per project may
 * carry `active: true` (the key step), rendered as a solid filled
 * marker. On narrow screens the rail turns into a vertical timeline.
 *
 * @param {object} props
 * @param {{title: string, sub?: string, active?: boolean}[]} props.nodes
 *   steps in pipeline order.
 */
export function ArchitectureDiagram({ nodes = [] }) {
  const reduce = useReducedMotion();

  if (nodes.length === 0) return null;

  const label = `Architecture: ${nodes.map((n) => n.title).join(" to ")}`;
  const countStyle = { "--step-count": nodes.length };

  if (reduce) {
    return (
      <ol className={styles.rail} style={countStyle} aria-label={label}>
        {nodes.map((node, i) => (
          <li className={styles.step} key={node.title + i}>
            <StepContent node={node} index={i} />
          </li>
        ))}
      </ol>
    );
  }

  return (
    <m.ol
      className={styles.rail}
      style={countStyle}
      aria-label={label}
      variants={list}
      initial="hidden"
      whileInView="show"
      viewport={{ once: true, margin: "0px 0px -10% 0px" }}
    >
      {nodes.map((node, i) => (
        <m.li className={styles.step} key={node.title + i} variants={step}>
          <StepContent node={node} index={i} />
        </m.li>
      ))}
    </m.ol>
  );
}

export default ArchitectureDiagram;
