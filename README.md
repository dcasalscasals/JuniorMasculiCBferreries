# CB Ferreries · Junior Masculí Interilles

Webapp independiente, responsive y preparada para GitHub + Vercel. El calendario y los resultados se consultan directamente del servicio público que alimenta la web oficial de la Federació de Bàsquet de les Illes Balears (FBIB). No necesita otro sitio web como intermediario ni datos copiados de una publicación anterior.

## Secciones

- **Calendario:** próximo partido destacado y jornadas de la fase activa.
- **Resultados y clasificación:** último resultado destacado, partidos disputados y resumen de la clasificación oficial disponible.
- **Análisis de partidos:** parciales por cuarto que publica FBIB, con enlace a la ficha federativa.
- **Jugadores:** promedios, porcentajes y aportación individual por partido una vez integradas las actas de la fase.

## Fases de competición FBIB

- **2026:** `IB-RED Interilles · Grup B-1` (grupo FBIB 4200). La clasificación final publicada por FBIB sitúa a CB Ferreries en primer lugar con 8 victorias y 2 derrotas.
- **2027:** `Fase Final IB-RED · G.5` (grupo FBIB 4340). Selector, calendario, resultados y actas permanecen filtrados por este grupo, separados de la fase 2026.

La ficha federativa del equipo está en [FBIB](https://www.fbib.es/equipo/10454). El primer puesto del grupo 2026 quedó confirmado en [la noticia oficial de FBIB](https://www.fbib.es/noticies/1454).

## Datos de actas y jugadores

El proyecto consulta el calendario FBIB y las estadísticas oficiales que alimentaban la versión anterior. Las funciones de Vercel llaman al servicio de estadísticas FBIB para obtener el acumulado por temporada y las actas por identificador de partido. La temporada solicitada cambia según el grupo seleccionado: 2026 para el Grup B-1 y 2027 para G.5. Si un acta aún no se ha publicado, el análisis individual de ese partido no se inventa y aparecerá cuando la fuente la tenga disponible.

El ZIP recibido también incluye cuatro actas guardadas del 6 de octubre de 2026. Se usan como respaldo si el servicio de actas no responde para esos partidos. Al ser copias históricas, no se presentan como una actualización en directo.

## Despliegue en Vercel

1. Sube el contenido de esta carpeta a un repositorio Git.
2. Importa el repositorio en Vercel. Si la carpeta está dentro de otra en el repositorio, selecciónala como **Root Directory**.
3. No hace falta comando de build ni framework. Las rutas de `api/` se ejecutan como funciones Node.js.
4. Despliega. Las funciones leen calendario, estadísticas acumuladas y actas de los servicios que alimentan los datos públicos de FBIB.
5. Opcionalmente configura `FBIB_MATCHES_URL` si FBIB cambia su endpoint de calendario.

Para abrir los datos en tu ordenador, sirve el proyecto desde Vercel o con un servidor de desarrollo que ejecute las funciones de `api/`. Abrir `index.html` como archivo local no ejecuta esas funciones.

## Identidad y criterios

Paleta: amarillo `#edbb00`, azul `#004d95`, azul noche `#111D33` y granate `#a50044`. La navegación móvil usa una barra inferior y controles táctiles amplios. El nombre `I.C.C.C.` se normaliza a **Camilo C.C.** en cualquier desglose de jugador que reciba la interfaz.

## Estructura

- `index.html`, `styles.css`, `brand.css`, `components.css`, `app.js`: interfaz.
- `logo-cb-ferreries.png`: logotipo.
- `api/`: funciones de Vercel para calendario y datos de partido.
- `lib/fbib.mjs`: conexión directa con el servicio de datos FBIB.
- `data/match-snapshots.mjs`: respaldo histórico de cuatro actas incluidas en el ZIP recibido.
- `vercel.json`: configuración mínima de Vercel.
