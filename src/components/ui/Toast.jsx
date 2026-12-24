import { Check, TriangleAlert } from 'lucide-react';
import { useApp } from '../../hooks/AppContext.jsx';
import s from './ui.module.css';

export default function Toast() {
  const { toast } = useApp();
  return (
    <div className={s.toastWrap} role="status" aria-live="polite">
      {toast && (
        <div key={toast.key} className={s.toast}>
          {toast.tone === 'ok' ? <Check size={18} aria-hidden="true" /> : <TriangleAlert size={18} aria-hidden="true" />}
          {toast.message}
          {toast.action && <button type="button" onClick={toast.action.onClick}>{toast.action.label}</button>}
        </div>
      )}
    </div>
  );
}
