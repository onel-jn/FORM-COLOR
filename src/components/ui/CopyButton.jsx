import { useEffect, useRef, useState } from 'react';
import { Check, Copy } from 'lucide-react';
import { useApp } from '../../hooks/AppContext.jsx';
import Button from './Button.jsx';

export default function CopyButton({ text, label = 'CSS', children = 'Copy', ...props }) {
  const { copy } = useApp();
  const [done, setDone] = useState(false);
  const timer = useRef();
  useEffect(() => () => clearTimeout(timer.current), []);

  const onClick = async () => {
    if (!(await copy(text, label))) return;
    setDone(true);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setDone(false), 1600);
  };
  return (
    <Button icon={done ? Check : Copy} onClick={onClick} {...props}>
      {children}
    </Button>
  );
}
