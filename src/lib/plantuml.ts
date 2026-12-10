export const PT: Record<string, [string, string]> = {
  seq: ["Secuencia", `@startuml
actor Usuario
participant "Aplicación web" as App
participant "Servidor API" as API
database BaseDatos

Usuario -> App: Abrir aplicación
App -> API: GET /items
API -> BaseDatos: Consultar items
BaseDatos --> API: Resultados
API --> App: 200 OK
App --> Usuario: Mostrar items
@enduml`],
  uso: ["Casos de uso", `@startuml
left to right direction
actor Cliente
actor Administrador
rectangle "Sistema de ventas" {
  Cliente --> (Registrarse)
  Cliente --> (Realizar pedido)
  Administrador --> (Gestionar productos)
  (Realizar pedido) ..> (Iniciar sesión) : <<include>>
}
@enduml`],
  cls: ["Clases", `@startuml
class Persona {
  - nombre: String
  - edad: int
  + caminar()
}
class Estudiante {
  - codigo: String
  + matricular()
}
class Curso {
  - nombre: String
  - creditos: int
}
Persona <|-- Estudiante
Estudiante "*" --> "*" Curso : cursa
@enduml`],
  pkg: ["Paquetes", `@startuml
package "Presentación" {
  [Vistas]
  [Controladores]
}
package "Negocio" {
  [Servicios]
}
package "Datos" {
  [Repositorios]
}
[Vistas] --> [Controladores]
[Controladores] --> [Servicios]
[Servicios] --> [Repositorios]
@enduml`],
  er: ["Base de datos (entidad-relación)", `@startuml
entity Cliente {
  * id_cliente : int <<PK>>
  --
  nombre : varchar(80)
  correo : varchar(80)
}
entity Pedido {
  * id_pedido : int <<PK>>
  --
  fecha : date
  id_cliente : int <<FK>>
}
entity Producto {
  * id_producto : int <<PK>>
  --
  nombre : varchar(80)
  precio : decimal
}
entity Detalle {
  * id_pedido : int <<FK>>
  * id_producto : int <<FK>>
  --
  cantidad : int
}
Cliente ||--o{ Pedido : realiza
Pedido ||--o{ Detalle : contiene
Producto ||--o{ Detalle : incluye
@enduml`],
  act: ["Actividades", `@startuml
start
:Ingresar credenciales;
if (¿Credenciales válidas?) then (sí)
  :Mostrar panel principal;
else (no)
  :Mostrar error;
endif
:Cerrar sesión;
stop
@enduml`],
  est: ["Estados", `@startuml
[*] --> Pendiente
Pendiente --> EnProceso : aprobar
EnProceso --> Completado : finalizar
EnProceso --> Pendiente : rechazar
Completado --> [*]
@enduml`],
  comp: ["Componentes", `@startuml
[Navegador] --> [API REST] : HTTPS
[API REST] --> [Servicio de pedidos]
[Servicio de pedidos] --> [Base de datos]
@enduml`],
  dep: ["Despliegue", `@startuml
actor Usuario
cloud Internet
node "Servidor web" {
  [Aplicación]
}
database MySQL
Usuario --> Internet
Internet --> [Aplicación] : HTTPS
[Aplicación] --> MySQL : JDBC
@enduml`],
  mind: ["Mapa mental", `@startmindmap
* Gestión de riesgos
** Identificar
** Analizar
*** Probabilidad
*** Impacto
** Tratar
** Monitorear
@endmindmap`],
};

const ALFABETO = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz-_";

function b64(d: Uint8Array) {
  const a = ALFABETO;
  let r = "";
  for (let i = 0; i < d.length; i += 3) {
    const b1 = d[i], b2 = i + 1 < d.length ? d[i + 1] : 0, b3 = i + 2 < d.length ? d[i + 2] : 0;
    r += a[b1 >> 2] + a[((b1 & 3) << 4) | (b2 >> 4)] + a[((b2 & 15) << 2) | (b3 >> 6)] + a[b3 & 63];
  }
  return r;
}

async function encode(t: string) {
  const b = new TextEncoder().encode(t);
  try {
    const cs = new CompressionStream("deflate-raw");
    const w = cs.writable.getWriter();
    w.write(b);
    w.close();
    return b64(new Uint8Array(await new Response(cs.readable).arrayBuffer()));
  } catch {
    // Respaldo sin compresión (formato hexadecimal de PlantUML)
    return "~h" + Array.from(b).map((v) => ("0" + v.toString(16)).slice(-2)).join("");
  }
}

export async function plantUrl(format: "png" | "svg", code: string) {
  return `https://www.plantuml.com/plantuml/${format}/${await encode(code)}`;
}
