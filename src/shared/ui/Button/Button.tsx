import { ButtonHTMLAttributes } from 'react';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  tone?: 'default' | 'primary' | 'danger';
}

export function Button({ tone = 'default', className, ...props }: ButtonProps) {
  const toneClass =
    tone === 'primary' ? 'button--primary' : tone === 'danger' ? 'button--danger' : '';

  return <button className={['button', toneClass, className].filter(Boolean).join(' ')} {...props} />;
}
