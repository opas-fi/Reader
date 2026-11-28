import { useId } from 'react';
import type { SelectHTMLAttributes, ReactNode } from 'react';
export default function SelectField({
  label,
  children,
  ...props
}: SelectHTMLAttributes<HTMLSelectElement> & {
  label: string;
  children: ReactNode;
}) {
  const id = useId();
  return (
    <label htmlFor={id}>
      {label}
      <select {...props} id={id} aria-label={props['aria-label'] ?? label}>
        {children}
      </select>
    </label>
  );
}
