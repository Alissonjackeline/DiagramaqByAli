interface Props {
  value: string;
  onChange: (value: string) => void;
  label?: string;
}

export default function EditableTitle({ value, onChange, label = "Nombre del proyecto" }: Props) {
  return (
    <div className="group flex items-center gap-1.5 max-md:w-full">
      <input
        id="nombre"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        aria-label={label}
        placeholder={label}
        className="w-48 min-w-0 border-b border-transparent bg-transparent text-[.95rem] font-semibold outline-none transition-colors hover:border-line focus:border-azul max-md:w-full max-md:flex-1"
      />
      <label
        htmlFor="nombre"
        title="Editar nombre"
        className="inline-flex cursor-pointer text-gray-400 transition-colors group-focus-within:text-azul group-hover:text-azul"
      >
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M12 20h9" />
          <path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z" />
        </svg>
      </label>
    </div>
  );
}