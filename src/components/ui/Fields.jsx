import { useEffect, useId, useState } from 'react';
import { clamp, normalizeHex } from '../../lib/color.js';
import s from './ui.module.css';

const decimals = (step) => (String(step).split('.')[1] ?? '').length;

/** 설정을 묶는 단위. 제목과 (선택) 설명, 오른쪽 동작 버튼을 가집니다. */
export function Group({ title, hint, action, children }) {
  return (
    <fieldset className={s.group}>
      <legend className="sr-only">{title}</legend>
      <div className={s.groupHead}>
        <h2 aria-hidden="true">{title}</h2>
        {action}
      </div>
      {hint && <p className={s.hint}>{hint}</p>}
      <div className={s.groupBody}>{children}</div>
    </fieldset>
  );
}

/**
 * 숫자 입력. 입력 중에는 자유롭게 고칠 수 있고, 범위 안의 값만 즉시 반영됩니다.
 * 포커스를 벗어나면 범위에 맞게 정리합니다.
 */
export function NumberInput({ value, onChange, min, max, step = 1, unit, label, id }) {
  const [draft, setDraft] = useState(null);
  const n = draft === null ? value : Number(draft);
  const invalid = draft !== null && (draft.trim() === '' || !Number.isFinite(n) || n < min || n > max);
  const fix = (v) => +clamp(v, min, max).toFixed(decimals(step));

  return (
    <span className={s.number} data-invalid={invalid}>
      <input
        id={id}
        type="number"
        inputMode={min < 0 ? 'text' : 'decimal'}
        aria-label={label}
        aria-invalid={invalid}
        min={min}
        max={max}
        step={step}
        value={draft ?? value}
        onChange={(e) => {
          const text = e.target.value;
          const v = Number(text);
          setDraft(text);
          if (text !== '' && Number.isFinite(v) && v >= min && v <= max) onChange(fix(v));
        }}
        onBlur={() => {
          if (invalid && draft.trim() !== '' && Number.isFinite(n)) onChange(fix(n));
          setDraft(null);
        }}
      />
      {unit && <span aria-hidden="true">{unit}</span>}
    </span>
  );
}

export function Slider({ label, value, onChange, min = 0, max = 100, step = 1, unit = 'px', hint }) {
  const id = useId();
  const pct = ((clamp(value, min, max) - min) / (max - min)) * 100;
  return (
    <div className={s.slider}>
      <div className={s.row}>
        <label htmlFor={id}>{label}</label>
        <NumberInput label={`${label} 직접 입력`} {...{ value, onChange, min, max, step, unit }} />
      </div>
      <input
        id={id}
        type="range"
        {...{ min, max, step, value }}
        aria-valuetext={`${value}${unit}`}
        style={{ '--pct': `${pct}%` }}
        onChange={(e) => onChange(Number(e.target.value))}
      />
      {hint && <p className={s.hint}>{hint}</p>}
    </div>
  );
}

export function NumberField({ label, hint, ...props }) {
  const id = useId();
  return (
    <div className={s.field}>
      <label htmlFor={id}>{label}</label>
      <NumberInput id={id} {...props} />
      {hint && <p className={s.hint}>{hint}</p>}
    </div>
  );
}

/** 컬러 피커와 HEX 입력을 하나로 묶은 필드. 올바른 색일 때만 onChange가 불립니다. */
export function ColorField({ label, value, onChange, hideLabel, children }) {
  const id = useId();
  const [draft, setDraft] = useState(null);
  const invalid = draft !== null && !normalizeHex(draft);

  useEffect(() => {
    setDraft((d) => (d !== null && normalizeHex(d) !== value ? null : d));
  }, [value]);

  return (
    <div className={s.field}>
      <label htmlFor={id} className={hideLabel ? 'sr-only' : undefined}>{label}</label>
      <div className={s.colorRow}>
        <div className={s.color} data-invalid={invalid}>
          <input
            type="color"
            aria-label={`${label} 컬러 피커`}
            value={value.toLowerCase()}
            onChange={(e) => {
              setDraft(null);
              onChange(e.target.value.toUpperCase());
            }}
          />
          <input
            id={id}
            type="text"
            spellCheck="false"
            autoComplete="off"
            maxLength={7}
            value={draft ?? value}
            aria-invalid={invalid}
            aria-describedby={invalid ? `${id}-err` : undefined}
            onFocus={(e) => e.target.select()}
            onChange={(e) => {
              setDraft(e.target.value);
              const hex = normalizeHex(e.target.value);
              // 세 자리 표기는 여섯 자리를 입력하는 도중일 수 있어, 입력을 마칠 때 확정합니다.
              if (hex && e.target.value.replace('#', '').length === 6) onChange(hex);
            }}
            onKeyDown={(e) => e.key === 'Enter' && e.currentTarget.blur()}
            onBlur={() => {
              const hex = draft === null ? null : normalizeHex(draft);
              if (hex) onChange(hex);
              if (hex) setDraft(null);
              else if (draft !== null) setTimeout(() => setDraft(null), 1500);
            }}
          />
        </div>
        {children}
      </div>
      {invalid && <p id={`${id}-err`} className={s.error}>#B59A7A처럼 3자리 또는 6자리 HEX로 입력해 주세요.</p>}
    </div>
  );
}

export function TextField({ label, value, onChange, hint, multiline, error, ...props }) {
  const id = useId();
  const Tag = multiline ? 'textarea' : 'input';
  return (
    <div className={s.field}>
      <label htmlFor={id}>{label}</label>
      <Tag
        id={id}
        className={s.text}
        value={value}
        rows={multiline ? 3 : undefined}
        aria-invalid={!!error}
        aria-describedby={hint || error ? `${id}-hint` : undefined}
        onChange={(e) => onChange(e.target.value)}
        {...props}
      />
      {(error || hint) && <p id={`${id}-hint`} className={error ? s.error : s.hint}>{error || hint}</p>}
    </div>
  );
}

/** options: [{ value, label }] 또는 [{ group, options }] */
export function Select({ label, value, onChange, options, hint }) {
  const id = useId();
  const item = (o) => <option key={o.value} value={o.value}>{o.label}</option>;
  return (
    <div className={s.field}>
      <label htmlFor={id}>{label}</label>
      <select id={id} className={s.text} value={value} onChange={(e) => onChange(e.target.value)}>
        {options.map((o) =>
          o.options ? <optgroup key={o.group} label={o.group}>{o.options.map(item)}</optgroup> : item(o),
        )}
      </select>
      {hint && <p className={s.hint}>{hint}</p>}
    </div>
  );
}

export function Segmented({ label, value, onChange, options, hideLabel }) {
  const name = useId();
  return (
    <div className={s.field} role="radiogroup" aria-label={label}>
      {!hideLabel && <span className={s.label} aria-hidden="true">{label}</span>}
      <div className={s.segmented}>
        {options.map((o) => (
          <label key={o.value}>
            <input type="radio" name={name} value={o.value} checked={o.value === value} onChange={() => onChange(o.value)} />
            <span>{o.label}</span>
          </label>
        ))}
      </div>
    </div>
  );
}

export function Toggle({ label, checked, onChange, hint }) {
  return (
    <div>
      <label className={s.toggle}>
        <span>{label}</span>
        <input type="checkbox" role="switch" checked={checked} onChange={(e) => onChange(e.target.checked)} />
      </label>
      {hint && <p className={s.hint}>{hint}</p>}
    </div>
  );
}

/** items: [{ name, thumb?: 스타일 객체, ... }] */
export function Presets({ items, onSelect, isActive, title = 'Presets', hint }) {
  return (
    <Group title={title} hint={hint}>
      <div className={s.presets} data-thumbs={!!items[0].thumb}>
        {items.map((p) => (
          <button key={p.name} type="button" aria-pressed={!!isActive?.(p)} onClick={() => onSelect(p)}>
            {p.thumb && <span className={s.thumb} aria-hidden="true"><i style={p.thumb} /></span>}
            {p.name}
          </button>
        ))}
      </div>
    </Group>
  );
}
