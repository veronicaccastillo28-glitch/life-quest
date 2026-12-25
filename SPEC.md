# Life Quest · Spec (v1 sencilla)

Juego de seguimiento de hábitos y metas para dos jugadores: **Vero** y **Diego**.
Estado: spec cerrado, listo para construir. Lo único marcado con ❓ son ideas para una versión futura.

---

## 1. Objetivo

Que Vero y Diego avancen juntos en sus hábitos y metas (personales, de pareja y de proyecto) con mecánicas de juego: XP, niveles, vidas, rachas y desbloqueos. Debe ser fácil de usar a diario desde el móvil y el ordenador, y ambos deben ver el mismo progreso.

## 2. Usuarios

| Jugador | Rol en el juego |
|---|---|
| Vero | Operaciones y negocio |
| Diego | Software y plataforma |

No hay cuentas ni contraseñas. Al abrir la app se elige personaje. Cada uno solo puede marcar sus tareas y las compartidas ("Ambos").

## 3. Qué existe hoy (`Life Quest.html`)

Un único archivo HTML de unos 216 KB (CSS, JavaScript e imágenes pixel art en base64), sin dependencias ni build.

### Funciones actuales

| Pestaña | Qué hace |
|---|---|
| 🏠 Centro de mando | Oficina pixel art, perfil (nivel, XP, vidas, recursos), fecha, computadora con "Current Quest" y "Next Milestone". |
| 🎯 Misiones | Misiones personales y compartidas agrupadas por recurso. Se pueden crear, editar y eliminar (máx. 12 pasos). |
| 💗 Sugerencias | Uno propone una tarea al otro. Flujo: Solicitada → Equivalencia → Aprobada. Máximo 10 por persona al mes. |
| ⏳ Timeline | Hitos por mes, uno por jugador. El del otro se ve en solo lectura. |
| 🏠 Hogar | Tareas de casa con puntos semanales (meta 10). Si no se llega, aparece "basura" en la escena. |
| ⚙️ Ajustes | Editar XP, cuota, vidas, castigo acordado, sueldo. Exportar/importar JSON. |
| 🚀 Proyectos futuros | Se desbloquea por fecha: empresa de papá (2027-01) y proyecto PUDO (2027-06 en el archivo actual; pasa a 2029). |
| 💰 Economía | Se desbloquea al registrar sueldo. Fondo Caracas ($18.000), metas de ahorro. |

### Reglas de juego actuales

- **XP y nivel:** cada tarea da XP. Nivel = `floor(XP / 250) + 1`.
- **Cuota mensual:** 150 XP por persona. Si no se llega al cerrar el mes se pierde 1 ❤️ (máx. 3).
- **Castigo:** texto libre acordado ("Cena preparada por quien falló + 1 semana de tareas del hogar").
- **Recursos:** cada tarea suma +1 a un recurso (dinero, tiempo, conocimientos, habilidades, contactos, experiencia).
- **Racha:** semanas seguidas con al menos una tarea completada.
- **Levels del proyecto PUDO:** 7 etapas (Aprendizaje, Investigación, Diseño del negocio, Desarrollo tecnológico, Validación, Piloto, Escalabilidad). Cada una tiene sus tareas y se abre cuando llega su fecha y se terminó la etapa anterior. No tienen relación con el nivel del personaje. (Se quitan todas en la v1: el PUDO empieza en 2029.)

### Datos y sincronización

- Estado en `localStorage` (clave `lifequest.v1`).
- Sincronización con Firebase Realtime Database por REST (GET + PATCH), con fusión por marca de tiempo.

## 4. Problemas detectados y soluciones

### 1. No hay hábitos recurrentes
**Problema:** todo son tareas de una sola vez. Solo el Hogar funciona por semanas.
**Solución:** la carta semanal de la sección 6, con su checklist ✅ / 🟡 / ❌, agradecimiento, mejora y canción.

### 2. Base de datos abierta
**Problema:** la URL de Firebase y la sala están escritas en el código, y las reglas permiten leer y escribir a cualquiera. Si el repositorio es público, cualquiera puede ver o borrar los datos.
**Solución:**
- Quitar la URL y la sala del código. Cada uno las pega una vez en el botón ☁️ y se guardan solo en su dispositivo.
- Crear una **sala nueva** con un nombre largo y aleatorio (ejemplo: `vd-8f3k2p9x7m1q`). La sala actual ya está escrita en el archivo y queda expuesta.
- Cambiar las reglas de Firebase para que no se pueda ver la lista de salas. Solo puede entrar quien sabe el nombre exacto, así que el nombre funciona como contraseña:
  `{"rules":{".read":false,".write":false,"rooms":{"$room":{".read":true,".write":true}}}}`
- Pasar la URL y la sala entre ustedes por mensaje privado, nunca por GitHub.
- Para una versión futura, si quieren más seguridad: inicio de sesión anónimo de Firebase.

### 3. Contenido fijo en el código
**Problema:** las etapas, misiones de campaña, el fondo y las fechas están mezclados con el resto del código. Cambiar el plan es difícil.
**Solución:**
- Mover todo ese contenido a un archivo aparte, `data.js`, con comentarios en español que expliquen qué es cada cosa. Para cambiar una fecha o una misión solo se toca ese archivo.
- Las misiones de campaña ya se pueden editar desde la app. Se mantiene así.
- Para una versión futura: editar el plan entero desde Ajustes, sin tocar archivos.

### 4. Archivo grande y difícil de mantener
**Problema:** todo está en un solo HTML de 216 KB, con el código muy comprimido y las imágenes metidas dentro como texto (base64).
**Solución:** separar el archivo en partes, sin cambiar cómo funciona la app:

```
index.html      estructura de la página
styles.css      colores y diseño
app.js          lógica del juego
data.js         contenido editable (sección anterior)
img/            imágenes pixel art en PNG (oficina, fondo, cocina)
```

- La app se ve y funciona igual. GitHub Pages sirve estos archivos sin problema.
- Las imágenes en PNG ocupan menos y el navegador las guarda en caché.
- Se hace **antes** de añadir lo nuevo, para construir sobre una base ordenada.

### 5. Ajustes permite editar XP a mano
**Problema:** desde Ajustes se puede cambiar XP, vidas y meses fallados sin ningún control. Sirve para corregir errores, pero también para saltarse las reglas.
**Solución:**
- Mantener la edición, porque es útil para corregir errores.
- Antes de guardar, la app pide confirmación: "¿Seguro que quieres cambiar tu XP de 300 a 500?".
- Cada cambio manual queda en un **historial visible para los dos**: "Vero cambió su XP de 300 a 500 · 12 nov".
- Cada uno solo puede editar sus propios valores, no los del otro.
- No hace falta la aprobación del otro.

## 5. Alcance de la v1 sencilla

### Incluye

1. **Hábitos con carta semanal (nuevo).** Ver sección 6.
2. **Misiones** (lo actual): tareas de una sola vez con pasos y XP.
3. **Progreso:** XP, nivel (250 XP por nivel), vidas y recursos.
4. **Hogar** y **Sugerencias** (lo actual).
5. **Tutorial** con botón en la cabecera. Ver sección 8.
6. **Sincronización** entre los dos dispositivos con la base de datos protegida. Ver sección 9.
7. **Publicación** con GitHub Pages, para abrirla desde el móvil con un enlace.

### Pestañas de la v1

Todas visibles desde el primer día. **No hay desbloqueos por nivel.**

| Pestaña | Contenido |
|---|---|
| 🏠 Centro de mando | Perfil, vidas, XP, oficina y resumen de la semana |
| ✅ Hábitos | Carta semanal tipo diario y cartas anteriores (nueva) |
| 🎯 Misiones | Misiones de una vez |
| 🏠 Hogar | Tareas de casa |
| 💗 Sugerencias | Propuestas entre Vero y Diego |
| ⏳ Timeline | Hitos por mes |
| ⚙️ Ajustes | Cuotas, castigo, sueldo e historial de cambios |

Desbloqueos que se mantienen, por fecha o por sueldo (no dependen del nivel):
- **Empresa de papá:** activa desde ya, porque el proyecto ya empezó. En el archivo actual estaba bloqueada hasta 2027-01.
- **PUDO:** tarjeta bloqueada hasta 2029.
- **Economía:** se abre al registrar el primer sueldo.

### 💗 Sugerencias (se mantiene como está)

Sirven para que uno le proponga una tarea al otro y que el intercambio sea justo: quien recibe un favor hace algo equivalente a cambio.

- Cada persona puede enviar **como máximo 10 sugerencias al mes**. Se pueden hacer para el mes actual o el siguiente, y la pestaña muestra cuántas te quedan.
- Al crear una sugerencia se elige la tarea, el mes, el XP, el recurso y quién la hace:
  - **"La hago yo"**: quiero hacer algo por la otra persona. Ella propone una tarea equivalente para sí misma.
  - **"La haces tú"**: le pido a la otra persona que haga algo. Si acepta, yo propongo una tarea equivalente para mí.
- **Flujo:** 🟠 Solicitada → 🟡 Equivalencia → 🟢 Aprobada.
  1. Quien recibe la sugerencia la acepta o la rechaza.
  2. Quien debe el favor propone su equivalencia. Su XP tiene que estar entre el 75% y el 125% del XP de la sugerencia.
  3. La otra persona aprueba la equivalencia o pide otra.
  4. Al aprobarla, las dos tareas pasan a **Misiones** de cada uno, marcadas con "💗 Sugerencia de…".
- Quien la envió puede cancelarla mientras siga en "Solicitada".
- En el Centro de mando aparecen las sugerencias aprobadas y un aviso cuando hay alguna esperando tu respuesta.

### Cambios respecto a la app actual

Lista de lo que hay que modificar en `Life Quest.html` para llegar a la v1.

**Primero: ordenar el archivo (sección 4)**
- [x] Separar en `index.html`, `styles.css`, `app.js`, `data.js` e `img/`, sin cambiar cómo funciona.
- [x] Mover el contenido editable a `data.js`.

**Nuevo**
- [x] Confirmación e historial de cambios manuales en Ajustes (sección 4).
- [x] Pestaña ✅ Hábitos con la carta semanal (sección 6).
- [x] Canción de la semana con reproductor y botón de Spotify (sección 6).
- [x] Reto semanal para recuperar vidas (sección 7).
- [x] Ruleta con burbuja 🎁 arrastrable y congeladores de corazón (sección 7).
- [x] Botón y pantallas del tutorial (sección 8).
- [x] Publicación en GitHub Pages como `index.html` (sección 9).

**Cambia**
- [x] Las vidas se pierden solo por la carta semanal.
- [x] Se quitan las 7 etapas del PUDO (Levels 1 a 7) y sus tareas.
- [x] En la computadora de la oficina, "Current Quest" pasa a mostrar tu próxima misión pendiente, y "Current Level" tu nivel de personaje.
- [x] Al llegar a 0 vidas: volver al nivel 1 y aplicar el castigo.
- [x] Proyecto PUDO: bloqueado hasta 2029, sin etapas ni tareas.
- [x] Empresa de papá: quitar el bloqueo de 2027-01 para que esté activa desde ya.
- [x] Empezar de cero: Vero y Diego arrancan en nivel 1, con 0 XP, 3 vidas, recursos en 0 y ninguna tarea completada. No se importan datos de la versión anterior.
- [x] La URL y la sala de Firebase salen del código. Se usa una sala nueva (sección 9).

**Se elimina**
- [x] Pestaña Riesgos / Bosses, incluida la lista de logros.
- [x] Copia de seguridad por Telegram.

**Se queda igual**
- Centro de mando, Misiones, Sugerencias, Hogar, Timeline, Ajustes, Economía y las misiones de la empresa de papá.

### Fuera de la v1

Cosas que no se harán en esta versión. Se pueden pensar para una versión futura.

- Cuentas de usuario con correo y contraseña.
- Notificaciones push al móvil.
- App nativa para instalar desde la tienda de aplicaciones.

## 6. Hábitos: la carta semanal

Los hábitos recurrentes se siguen **una vez a la semana** con una carta tipo diario (journaling). En el Centro de mando se puede ir adelantando la semana: marcar los días (L a D) en que se hizo cada hábito y escribir lo que se hizo bien y qué mejorar. Los días no dan XP ni quitan vidas: la respuesta ✅ / 🟡 / ❌ se elige al llenar la carta. Los días se sincronizan (`S.dy`); los textos quedan como borrador en el dispositivo.

**Diferencia con una misión:** la misión se hace una vez y termina. El hábito se repite todas las semanas.

### Lista de hábitos

- Cada jugador crea sus hábitos: nombre, icono, XP (5, 10 o 20) y recurso que hace crecer.
- Un hábito puede ser de Vero, de Diego o de "Ambos". Los de "Ambos" aparecen en la carta de los dos y cada uno responde por sí mismo.
- Se pueden editar o archivar. Un hábito archivado deja de salir en las cartas nuevas, pero sigue en las cartas antiguas.

### La carta de la semana

Cada jugador llena su carta una vez por semana. La carta tiene tres partes, en este orden:

**1. Checklist de hábitos.** Cada hábito tiene tres opciones:

| Opción | Significado | XP |
|---|---|---|
| ✅ Sí | Lo cumplí esta semana | XP completo del hábito |
| 🟡 Más o menos | Lo hice a medias | Mitad del XP |
| ❌ No | No lo hice | 0 XP |

**2. Lo que hice bien (agradecimiento).** Texto libre. Ejemplo: "Agradezco haber leído en el metro tres días aunque estaba cansada".

**3. Qué puedo mejorar la próxima semana.** Texto libre. Ejemplo: "Dejar el móvil fuera del cuarto para dormir antes".

**4. 🎵 Canción que me recordó a ti esta semana.** Opcional. Tiene tres campos:
- Enlace de Spotify: se pega el enlace de "Compartir → Copiar enlace de la canción".
- Nombre de la canción y artista: texto libre, por si el enlace falla.
- Por qué me recordó a ti: una línea opcional.

Reglas de la canción:
- Solo se aceptan enlaces que empiecen por `https://open.spotify.com/`. Si el enlace no es de Spotify, la app avisa y no lo guarda.
- Durante **toda la semana siguiente**, a la otra persona le sale una tarjeta "🎵 [Nombre] pensó en ti con esta canción", con el nombre de la canción, el motivo y el botón **"Escuchar en Spotify"**.
- La tarjeta sale en el Centro de mando y arriba de su carta de la semana. Al pasar esa semana se quita de ahí, pero sigue guardada en el historial de cartas.
- El enlace se abre en una pestaña nueva o en la app de Spotify del móvil.
- La tarjeta tiene **las dos opciones**:
  1. **Reproductor de Spotify dentro de la tarjeta**, para escuchar sin salir de la app. Usa el reproductor oficial de Spotify (`open.spotify.com/embed/...`). Si la persona tiene la sesión de Spotify abierta en ese navegador, suena la canción completa. Si no, solo suena una muestra de 30 segundos.
  2. **Botón "Escuchar en Spotify"**, que abre la canción completa en la app de Spotify o en una pestaña nueva.

Al enviar la carta:
- Se suma el XP de los hábitos y +1 al recurso de cada hábito marcado ✅ o 🟡.
- La carta queda guardada y **no se puede corregir** después de enviarla. Antes de enviar, la app pide confirmación.
- Lo que escribiste en "Qué puedo mejorar" aparece arriba de la carta de la semana siguiente como recordatorio.

### Cuándo se llena

- La carta se abre el **domingo** y se puede llenar hasta el **lunes a las 23:59**.
- Si se pasa el plazo sin enviarla, todos los hábitos cuentan como ❌ No.
- En el Centro de mando aparece un aviso mientras la carta de la semana está pendiente.

### Relación con las vidas

- Si en la carta hay al menos un ❌ **No**, se pierde **1 vida**. Como máximo 1 por semana.
- 🟡 **Más o menos** no quita vida por sí solo, pero **3 🟡 en la misma carta cuentan como un ❌** y quitan 1 vida.
- Si tienes un congelador de corazón, se gasta uno y no pierdes la vida (ver sección 7).

### Historial y lectura entre los dos

- La pestaña muestra las cartas anteriores, de la más nueva a la más antigua.
- Cada uno puede ver el checklist de hábitos y la canción del otro, sin poder editarlos. **Lo que hice bien** y **Qué puedo mejorar** son **privados**: solo los ve quien los escribió.
- La privacidad se aplica en la app. Los textos se guardan en la misma sala de Firebase que el resto de los datos, así que no están cifrados.
- Racha por hábito: semanas seguidas marcadas ✅.

### Modelo de datos

Hábito (`S.hb`):

```json
{
  "id": "h_abc123",
  "owner": "vero | diego | A",
  "name": "Leer 20 minutos",
  "icon": "📚",
  "xp": 10,
  "res": "conocimientos",
  "archived": false,
  "created": 1714000000000,
  "updated": 1714000000000
}
```

Carta (`S.cards`, una por jugador y semana; la clave es el lunes de esa semana):

```json
{
  "2026-11-02": {
    "vero": {
      "answers": { "h_abc123": "yes | half | no" },
      "good": "Agradezco haber leído en el metro tres días.",
      "improve": "Dejar el móvil fuera del cuarto.",
      "song": {
        "url": "https://open.spotify.com/track/...",
        "title": "Nombre de la canción · Artista",
        "why": "La escuchamos en el viaje"
      },
      "xp": 25,
      "lifeLost": false,
      "freezeUsed": false,
      "sent": 1714000000000
    }
  }
}
```

Se sincroniza con Firebase con la misma fusión por fecha de actualización que el resto de los datos.

## 7. Vidas, castigo, reto de recuperación y ruleta

### Pérdida de vida

- Si la carta de la semana tiene al menos un ❌ No, o 3 🟡, el jugador pierde **1 vida** (ver sección 6).
- Como máximo se pierde 1 vida por semana.
- Cada jugador empieza con 3 vidas.
- Si el jugador tiene un **congelador de corazón**, se gasta uno y **no pierde la vida** esa semana (ver "Ruleta del regalo").
- La **cuota mensual** de 150 XP ya **no quita vidas**. Se queda solo como barra de progreso del mes, sin castigo.

### Recuperar vidas: reto semanal

- Si tienes menos de 3 vidas, puedes activar un **reto semanal de recuperación**.
- El reto dura 7 días desde que se activa. Solo puede haber un reto activo a la vez.
- Si lo completas a tiempo, recuperas **1 vida**, sin pasar de 3.
- Si no lo completas, no pasa nada más: sigues con las vidas que tenías y puedes intentar otro reto la semana siguiente.
- **La app elige el reto automáticamente** entre las recomendaciones del corcho 📌 Éxitos (ver sección 14).

**Cómo elige el reto**
1. Toma las recomendaciones de 📌 Éxitos que todavía no has hecho.
2. Da prioridad a las que subió tu pareja.
3. Se puede pedir otro reto una vez. Si no queda ninguna sin hacer, hay que subir otra.

**Cómo se completa**
- El reto se completa cuando **la pareja confirma** que lo hiciste (por ejemplo, que te escuchó explicar el artículo). Así el reto incluye a los dos.
- Si se completa en 7 días, recuperas 1 vida.

**Por qué plantillas y no una IA externa:** usar una IA real (como ChatGPT) necesita una clave de pago. En una página pública de GitHub esa clave quedaría a la vista de cualquiera. Las plantillas funcionan sin internet, gratis y sin riesgos. ❓ Para una versión futura se puede conectar una IA real a través de un servidor intermedio que guarde la clave.

### Cuando te quedas sin vidas

- Al llegar a 0 vidas:
  1. El jugador **vuelve al nivel 1** con 0 XP y recupera 3 vidas.
  2. Cumple el **castigo acordado** (la cena y las tareas del hogar). El castigo solo se aplica al llegar a 0 vidas, no por cada vida perdida.
- Las misiones y cartas completadas quedan guardadas como historial.

### Ruleta del regalo

Una ruleta que se puede girar cada 48 horas. Puede dar un **congelador de corazón**, que sirve para no perder una vida.

**Cómo funciona**
1. Cada jugador puede girar la ruleta una vez cada 48 horas.
2. Si sale el congelador, se guarda en el inventario del jugador. Si no sale, no pasa nada.
3. Se pueden guardar como máximo **3 congeladores**. Con 3 guardados no se puede girar.
4. Cada congelador **vence 3 semanas (21 días) después de recibirlo**. Si no se usa antes, desaparece.
5. Cada congelador muestra una **cuenta regresiva en días** ("vence en 12 días").
6. Al cerrar la semana, si el jugador habría perdido una vida, se gasta solo el congelador que vence antes.

**Probabilidad:** `5% + 2% por cada nivel`, con tope de **85%**.

| Nivel | Probabilidad |
|---|---|
| 1 | 7% |
| 5 | 15% |
| 10 | 25% |
| 20 | 45% |
| 30 | 65% |
| 40 o más | 85% |

Como al llegar a 0 vidas se vuelve al nivel 1, perder todo también devuelve la probabilidad más baja. Subir de nivel protege más.

**La burbuja**
- Es un botón redondo con el icono 🎁, flotando sobre la pantalla en todas las pestañas.
- Se puede **arrastrar** a cualquier parte de la pantalla, con el dedo o con el ratón. La posición se guarda en ese dispositivo.
- Cuando hay un giro disponible, la burbuja late o brilla. Cuando no, muestra el tiempo que falta (ejemplo: "31 h").
- Al tocarla se abre la ventana de la ruleta con el botón "Girar", el resultado y la lista de congeladores con su cuenta regresiva.
- Si el sistema tiene activada la opción de reducir movimiento, la animación es mínima.

**Datos por jugador (se sincronizan):** hora del último giro y lista de congeladores con su fecha de vencimiento. La posición de la burbuja solo se guarda en el dispositivo.

## 8. Tutorial

- Botón **"❓ Tutorial"** siempre visible en la cabecera.
- Se abre solo la primera vez que alguien entra. Después queda guardado en el dispositivo que ya se vio.
- Es una ventana con mensajes cortos, con botones "Anterior", "Siguiente" y "Saltar". Se puede repetir cuando se quiera.
- Contenido, en este orden:
  1. Qué es Life Quest y para qué sirve.
  2. Elegir personaje y cambiar entre Vero y Diego.
  3. XP y niveles: cómo se gana XP y cada cuánto se sube de nivel.
  4. Hábitos y la carta semanal: Sí / Más o menos / No, agradecimiento, qué mejorar y la canción para el otro.
  5. Misiones: la diferencia con un hábito.
  6. Vidas: cuándo se pierde una y qué pasa al llegar a 0 (vuelves al nivel 1).
  7. Reto semanal para recuperar una vida, y ruleta con congeladores de corazón (burbuja 🎁, vencen a los 21 días).
  8. Recursos: qué significan dinero, tiempo, conocimientos, habilidades, contactos y experiencia.
  9. Hogar y Sugerencias en una pantalla cada una.
  10. Sincronización: cómo conectar el segundo dispositivo.

## 9. Seguridad y publicación

- El repositorio es **público**, porque GitHub Pages es gratis solo así.
- La URL de Firebase y el nombre de la sala **no van en el código**. Cada jugador las pega una vez en el botón ☁️ y quedan guardadas solo en su dispositivo.
- Reglas de Firebase que solo permiten leer y escribir si se conoce el nombre exacto de la sala:
  `{"rules":{".read":false,".write":false,"rooms":{"$room":{".read":true,".write":true}}}}`
- Usar una sala nueva con nombre largo y aleatorio, porque la actual ya está escrita en el archivo original.
- El enlace final tendrá la forma `https://<usuario>.github.io/<repositorio>/`. El archivo se renombra a `index.html`.

## 10. Criterios de aceptación

- [x] Vero crea el hábito "Leer 20 min" (10 XP) y aparece en su carta de la semana.
- [x] En la carta, cada hábito tiene las opciones ✅ Sí, 🟡 Más o menos y ❌ No.
- [x] ✅ da 10 XP, 🟡 da 5 XP y ❌ da 0 XP.
- [x] La carta tiene debajo "Lo que hice bien" y "Qué puedo mejorar", y no se envía sin responder todos los hábitos.
- [x] Solo se puede enviar una carta por jugador y semana.
- [x] La canción es opcional. Un enlace que no empiece por `https://open.spotify.com/` no se guarda.
- [x] Si Vero pone una canción en su carta, a Diego le sale la tarjeta con "Escuchar en Spotify" durante toda la semana siguiente, y después desaparece del Centro de mando.
- [x] Lo escrito en "Qué puedo mejorar" aparece como recordatorio en la carta de la semana siguiente.
- [x] Si la carta tiene al menos un ❌, se pierde 1 vida. Con dos ❌ se sigue perdiendo solo 1.
- [x] Una carta con 2 🟡 y ningún ❌ no quita vida. Con 3 🟡 quita 1 vida.
- [x] La carta se puede enviar desde el domingo hasta el lunes a las 23:59, y no se puede corregir después.
- [x] Diego no ve "Lo que hice bien" ni "Qué puedo mejorar" de Vero, pero sí su checklist y su canción.
- [x] Si se pasa el plazo sin enviar la carta, todos los hábitos cuentan como ❌.
- [x] Al llegar a 0 vidas el jugador vuelve al nivel 1 con 0 XP y 3 vidas.
- [x] Con un congelador guardado, cerrar la semana sin cumplir un hábito no resta vida y gasta un congelador.
- [x] La ruleta solo se puede girar una vez cada 48 horas y no se puede girar con 3 congeladores guardados.
- [x] La probabilidad del congelador es 5% + 2% por nivel, con tope de 85%.
- [x] Cada congelador muestra los días que le quedan y desaparece 21 días después de recibirlo.
- [x] Si hay varios congeladores, se gasta primero el que vence antes.
- [x] Con menos de 3 vidas se puede activar un reto semanal. Completarlo en 7 días da +1 vida, sin pasar de 3.
- [x] El reto lo elige la app a partir de un hábito marcado ❌ o 🟡 en la última carta, y se puede cambiar una vez.
- [x] El reto solo se completa cuando la pareja lo confirma.
- [x] No completar la cuota mensual no quita vidas.
- [x] Cambiar XP o vidas en Ajustes pide confirmación y aparece en el historial para los dos.
- [x] El castigo acordado solo aparece al llegar a 0 vidas.
- [x] La tarjeta de la canción muestra el reproductor de Spotify y el botón "Escuchar en Spotify".
- [x] La burbuja 🎁 se arrastra con el dedo y el ratón, y mantiene su posición al recargar.
- [x] Diego no puede llenar la carta de Vero.
- [x] Los hábitos de "Ambos" salen en las dos cartas y cada uno responde por sí mismo.
- [ ] Una carta enviada desde el móvil de Vero se ve en el de Diego tras sincronizar.
- [x] Cada persona puede enviar como máximo 10 sugerencias por mes. La número 11 no se puede enviar.
- [x] Al aprobar una equivalencia, las dos tareas aparecen en Misiones de cada uno.
- [x] El tutorial se abre solo la primera vez y se puede abrir con el botón.
- [x] Todas las pestañas de la sección 5 se ven desde el nivel 1.
- [x] Al abrir la versión nueva por primera vez, los dos están en nivel 1, con 0 XP y 3 vidas.
- [x] El archivo publicado no contiene URLs ni tokens de servicios.

## 11. Decisiones tomadas

| Tema | Decisión |
|---|---|
| Frecuencia de hábitos | Semanal, con meta de veces por semana |
| Fallar hábitos | Pierde 1 vida por semana, máximo |
| Desbloqueos por nivel | Se quitan |
| Quedarse sin vidas | Se vuelve al nivel 1 |
| Ruleta | Cada 48 h, con burbuja 🎁 arrastrable. Da un congelador de corazón. Probabilidad sube con el nivel |
| Hábitos | Carta semanal: checklist con Sí / Más o menos / No, agradecimiento, qué mejorar y canción |
| Plazo de la carta | Se abre el domingo, se envía hasta el lunes a las 23:59 |
| Más o menos | No quita vida. 3 🟡 en la misma carta cuentan como un ❌ |
| Privacidad | "Lo que hice bien" y "Qué puedo mejorar" son privados |
| Corregir la carta | No se puede después de enviarla |
| Canción de la semana | Parte opcional de la carta. La otra persona la ve toda la semana siguiente con enlace a Spotify |
| Repositorio | Público, con GitHub Pages |
| Firebase | Fuera del código, con reglas por sala |
| Tutorial | Botón en la cabecera y apertura automática la primera vez |
| Economía | Se mantiene como está |
| Proyecto PUDO | Empieza en 2029. En la v1 sale como tarjeta bloqueada "Disponible en 2029", sin etapas ni tareas definidas |
| Recuperar vidas | Reto semanal: +1 vida si se completa en 7 días |
| Elegir el reto | Automático con plantillas que refuerzan un hábito. La pareja confirma que se hizo |
| Cuota mensual | No quita vidas, solo es una barra de progreso |
| Etapas 1 a 7 del PUDO | Se quitan todas hasta 2029 |
| Cambios manuales en Ajustes | Confirmación e historial visible, sin aprobación del otro |
| Castigo | Solo al llegar a 0 vidas, junto con volver al nivel 1 |
| Ruleta | Tope de 85%, máximo 3 congeladores, cada uno vence a los 21 días con cuenta regresiva |
| Canción en la tarjeta | Reproductor de Spotify dentro y botón "Escuchar en Spotify" |
| Exportar / importar JSON | Se elimina. Los datos se guardan en el navegador de cada móvil y en Firebase |
| Datos al empezar | Todo a cero: nivel 1, 0 XP, 3 vidas, sin datos de la versión anterior |
| Plantillas del reto | Aprobadas como están en la sección 7 |
| Proyectos futuros | Solo la empresa de papá (activa) y la tarjeta bloqueada del PUDO 2029 |

## 12. Preguntas abiertas

Ninguna. Todas las decisiones están en la sección 11.

## 13. Cambios del 26 dic 2026

- La carta semanal muestra si se cumplió la limpieza de la casa (10 puntos en esa semana). No da XP ni quita vidas.
- Nuevo recurso 💞 Relación.
- La equivalencia de una sugerencia la propone siempre quien recibe la solicitud, y la aprueba quien la envió.
- Los hábitos de ⏳ Tiempo tienen temporizador en el Centro de mando. Al terminar suena una alarma y se marca el día.

## 14. Corcho de Éxitos, hogar, perfil e icono

### 📌 Éxitos (pestaña Hábitos)
- Cada recomendación tiene título, tipo (leer, ver, escuchar, hacer), minutos y un enlace `https://` (Substack, YouTube o PDF). No se suben archivos.
- Todas son de la categoría ⏳ Tiempo.
- Subir da 10 XP (máximo 3 con premio por semana). Hacerla da 20 XP y +1 Tiempo, una vez por persona.
- Se puede usar el temporizador (al terminar la marca como hecha) o pulsar "La hice". Solo quien la subió puede quitarla.
- Datos en `S.rc`, sincronizados con Firebase.

### Tareas del hogar (sustituye la regla anterior)
- Añadir una tarea da 2 puntos de limpieza y **0 XP**. Completarla da 3 puntos y 5 XP.
- Se puede editar el nombre y quién la hace. El XP ya ganado se conserva.
- Al sincronizar, se recupera el XP de limpieza que falte según el registro de tareas.

### Perfil del Centro de mando
- Muestra todas las misiones activas agrupadas por recurso, con el XP pendiente de cada una, el subtotal y el total.

### Icono
- `favicon.png` y `apple-touch-icon.png` en la raíz, en pixel art basado en el logo.
