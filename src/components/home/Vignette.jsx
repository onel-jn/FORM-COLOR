import s from './vignette.module.css';

// 도구마다 결과물을 짐작할 수 있는 작은 견본. 모두 CSS로만 그립니다.
const ART = {
  'color-palette': (
    <div className={s.palette}>
      {['#34332F', '#7F6343', '#B59A7A', '#D9C7AC', '#EFE8DC'].map((c) => <i key={c} style={{ background: c }} />)}
    </div>
  ),
  'gradient-studio': <div className={s.gradient} />,
  'font-pairing': <div className={s.fonts}><b>Aa</b><span>가나다</span></div>,
  'box-shadow': <div className={s.shadow} />,
  'type-scale': <div className={s.scale}><i>A</i><i>A</i><i>A</i><i>A</i><i>A</i></div>,
  'contrast-checker': <div className={s.contrast}><i>Aa</i><i>Aa</i></div>,
  'button-generator': <div className={s.buttons}><i>Button</i><i>Button</i></div>,
  glassmorphism: <div className={s.glass}><i /><i /><b /></div>,
  'border-radius': <div className={s.radius} />,
  'css-animation': <div className={s.motion}><i /><i /><i /><i /></div>,
  'spacing-calculator': <div className={s.spacing}>{[4, 8, 16, 24, 32, 48].map((n) => <i key={n} style={{ width: n }} />)}</div>,
  'og-image': <div className={s.og}><b>Title</b><i /></div>,
  'heading-checker': <div className={s.outline}><i>H1</i><i>H2</i><i>H3</i><i>H2</i></div>,
  'faq-generator': <div className={s.faq}><i>Q</i><i>A</i><i>Q</i></div>,
  'fluid-type': <div className={s.fluid}><i>Aa</i><i>Aa</i><i>Aa</i></div>,
  'flex-grid': <div className={s.bento}><i /><i /><i /><i /><i /></div>,
  'favicon-generator': <div className={s.favicon}><i>F</i><span>My Site</span></div>,
  'placeholder-image': <div className={s.placeholder}>800 × 600</div>,
};

export default function Vignette({ id }) {
  return <div className={s.box} aria-hidden="true">{ART[id]}</div>;
}
