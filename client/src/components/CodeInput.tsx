// The big textarea where the user pastes code or a diff.
// Monospace font + dark background so it feels like a code editor.

type CodeInputProps = {
  value: string;
  onChange: (value: string) => void;
  disabled: boolean;
};

export function CodeInput({ value, onChange, disabled }: CodeInputProps) {
  return (
    <textarea
      value={value}
      onChange={(e) => onChange(e.target.value)}
      disabled={disabled}
      placeholder="Paste your code or git diff here..."
      // font-mono = monospace, text-sm = readable code size
      className="w-full h-64 p-4 rounded-lg bg-gray-900 text-gray-100 font-mono text-sm border border-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50"
      spellCheck={false}
    />
  );
}
