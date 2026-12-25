import { type ComponentProps, useState } from 'react';

interface DraftInputProps extends Omit<ComponentProps<'input'>, 'value' | 'onChange' | 'onBlur'> {
  value: string;
  onValueChange: (text: string) => void;
}

/** Champ dont la valeur est nettoyée à l'enregistrement : montre le texte tel que tapé jusqu'à la sortie du champ. */
export function DraftInput({ value, onValueChange, ...props }: DraftInputProps) {
  const [draft, setDraft] = useState<string | null>(null);
  return (
    <input
      {...props}
      value={draft ?? value}
      onChange={(e) => {
        setDraft(e.target.value);
        onValueChange(e.target.value);
      }}
      onBlur={() => setDraft(null)}
    />
  );
}
