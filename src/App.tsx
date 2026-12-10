import { useMemo, useState } from "react";
import type { Dd } from "./types";
import { loadInitial, save } from "./lib/storage";
import { useAutosave } from "./hooks/useAutosave";
import { NAV_GROUPS, TABS } from "./config/tabs";
import EditableTitle from "./components/ui/EditableTitle";
import NavBar from "./components/ui/NavBar";
import logo from "./assets/logo.png";

export default function App() {
  const [init] = useState(loadInitial);
  const [nombre, setNombre] = useState(init.nombre);
  const [R, setR] = useState(init.R);
  const [I, setI] = useState(init.I);
  const [D, setD] = useState(init.D);
  const [plant, setPlant] = useState(init.plant);
  const [tab, setTab] = useState(TABS[0].id);

  const snapshot = useMemo(() => ({ nombre, R, I, D, plant }), [nombre, R, I, D, plant]);

  const status = useAutosave(
    snapshot,
    (s) => save(s.nombre, s.R, s.I, s.D, s.plant),
    init.okLS
      ? { text: "Guardado automáticamente.", kind: "ok" }
      : { text: "Este navegador no permite guardar: los cambios se perderán al cerrar.", kind: "warn" }
  );

  const setDd = (id: string, d: Dd) => setD((prev) => ({ ...prev, [id]: d }));
  const active = TABS.find((t) => t.id === tab);

  return (
    <>
      <NavBar
        brand={
          <>
            <img src={logo} alt="Logo DiagramaqByAli" className="mr-2 h-9 w-auto shrink-0 object-contain" />
            <EditableTitle value={nombre} onChange={setNombre} />
          </>
        }
        groups={NAV_GROUPS}
        active={tab}
        onSelect={setTab}
      />

      <main className="mx-auto max-w-295 px-4 pb-14 pt-6 max-md:px-3 max-md:pb-10 max-md:pt-4">
        {active?.render({ nombre, R, setR, I, setI, plant, setPlant, D, setDd })}
      </main>
    </>
  );
}