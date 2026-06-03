import { InputHTMLAttributes, ReactNode, TextareaHTMLAttributes } from 'react';

interface BaseProps {
  label: string;
  suffix?: ReactNode;
}

type InputProps =
  | (BaseProps &
      InputHTMLAttributes<HTMLInputElement> & {
        multiline?: false;
      })
  | (BaseProps &
      TextareaHTMLAttributes<HTMLTextAreaElement> & {
        multiline: true;
      });

export function Input(props: InputProps) {
  const { label, suffix } = props;

  return (
    <label className="field">
      <span className="field__label">{label}</span>
      {'multiline' in props && props.multiline
        ? (() => {
            const { multiline: _multiline, className, ...textareaProps } = props;
            return (
              <textarea
                {...textareaProps}
                className={['input', 'textarea', className].filter(Boolean).join(' ')}
              />
            );
          })()
        : (() => {
            const { multiline: _multiline, className, ...inputProps } = props;
            return (
              <input {...inputProps} className={['input', className].filter(Boolean).join(' ')} />
            );
          })()}
      {suffix}
    </label>
  );
}
