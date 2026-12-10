import logo from "../../assets/logo.png";
interface Props {
  value: string;
  onChange: (value: string) => void;
  label?: string;
}

export default function EditableTitle({ value, onChange, label = "Nombre del proyecto" }: Props) {

  return (
    <div className="group flex max-w-xl items-center gap-3 border-b-2 border-dashed border-gray-400 pb-0.5 transition-colors focus-within:border-solid focus-within:border-azul hover:border-solid hover:border-azul">

      <img
        src={logo}
        alt="Logo DiagramaqByAli"
        className="h-12 w-12 shrink-0 object-contain"
      />

      <input
        id="nombre"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        aria-label={label}
        placeholder={label}
        className="w-full bg-transparent text-2xl font-bold outline-none max-md:text-xl"
      />

      <label
        htmlFor="nombre"
        title="Editar nombre"
        className="inline-flex cursor-pointer text-gray-400 transition-colors group-focus-within:text-azul group-hover:text-azul"
      >
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M12 20h9" />
          <path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z" />
        </svg>
      </label>
    </div>
  );
}
