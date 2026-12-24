import { Link } from 'react-router-dom';
import { getTool } from '../../data/tools.js';
import { TOOL_ICONS } from '../../data/icons.js';
import { HANDOFF_TARGETS, colorPatch } from '../../lib/colorHandoff.js';
import s from './toolLayout.module.css';

const short = (name) => name.replace(/ (Generator|Studio|Checker)$/, '').replace(' & Meta', '');

/** 지금 색을 그대로 들고 다른 도구로 이동하는 링크 모음 */
export default function SendColors({ from, colors, main }) {
  return (
    <section className={s.send} aria-label="이 색으로 이어서 만들기">
      <h2>이 색으로 이어서 만들기</h2>
      <ul>
        {HANDOFF_TARGETS.filter((id) => id !== from).map((id) => {
          const Icon = TOOL_ICONS[id];
          return (
            <li key={id}>
              <Link to={`/tools/${id}`} state={{ colors: colorPatch(id, colors, main) }}>
                <Icon size={17} strokeWidth={1.75} aria-hidden="true" />
                {short(getTool(id).name)}
              </Link>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
