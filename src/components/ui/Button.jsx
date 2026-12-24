import s from './ui.module.css';

export default function Button({ variant = 'secondary', size, icon: Icon, className = '', children, ...props }) {
  return (
    <button type="button" className={`${s.btn} ${className}`} data-variant={variant} data-size={size} {...props}>
      {Icon && <Icon size={size === 'small' ? 16 : 18} strokeWidth={1.75} aria-hidden="true" />}
      {children}
    </button>
  );
}
