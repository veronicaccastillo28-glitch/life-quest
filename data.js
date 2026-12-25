/* =====================================================================
   LIFE QUEST · CONTENIDO EDITABLE
   Aquí está todo el contenido del juego que se puede cambiar sin tocar
   la lógica (app.js). Guarda el archivo y recarga la página.
   ===================================================================== */

/* Recursos: cada tarea suma +1 al recurso que tenga asignado.
   clave: texto que se muestra (el primer emoji se usa como icono). */
const RES={dinero:"💰 Dinero ($)",tiempo:"⏳ Tiempo (h)",conocimientos:"🧠 Conocimientos",habilidades:"💻 Habilidades",contactos:"🤝 Contactos",experiencia:"🏆 Experiencia"};

/* Misiones fijas de la campaña.
   Cada tarea es: [id, texto, responsable, xp, recurso]
   - id: código único, no lo cambies si la tarea ya se usó.
   - responsable: "V" = Vero, "D" = Diego, "A" = Ambos.
   - recurso: una de las claves de RES (dinero, tiempo, conocimientos...). */
const QUESTS=[
 {id:"caracas",t:"Main Quest 2: Construir nuestra vida en Caracas",img:"city",d:"Llegar a Caracas con estabilidad, vivienda, vehículo y colchón financiero.",tasks:[["c1","Investigar zonas y precios de vivienda","A",50,"conocimientos"],["c2","Definir vehículo objetivo y costos de mantenimiento","A",50,"conocimientos"],["c3","Plan de mudanza y documentación","A",60,"experiencia"],["c4","Fondo de emergencia de $3.000 completado","A",150,"dinero"]]},
 {id:"vero",t:"Subquest Vero: Desbloquear mi puesto en la empresa familiar",img:"fin",d:"Business Analytics. Meta inicial: ≥ $600/mes.",tasks:[["v1","Certificación en Business Analytics","V",100,"habilidades"],["v2","Proyecto analítico para la empresa familiar","V",120,"experiencia"],["v3","Propuesta formal de puesto","V",80,"contactos"],["v4","Ingreso ≥ $600/mes alcanzado","V",200,"dinero"]]},
 {id:"diego",t:"Subquest Diego: Incorporarme al proyecto familiar",img:"tech",d:"Prácticas, ahorro y desarrollo de software.",tasks:[["d1","Conseguir prácticas profesionales","D",120,"experiencia"],["d2","Portafolio de software publicado","D",100,"habilidades"],["d3","Ahorro mensual constante (3 meses)","D",100,"dinero"],["d4","Presentar plataforma al equipo familiar","D",80,"contactos"]]}];

/* Metas de ahorro personales (pestaña Economía). by = mes límite "AAAA-MM". */
const SIDE=[{id:"phone",t:"📱 New Phone Unlocked",goal:1200,by:"2027-09",who:"vero"},{id:"upg",t:"✨ Personal Upgrade",goal:500,by:"2027-10",who:"vero"}];

/* Fondo Caracas: [concepto, monto en $]. FUND_TOTAL es la suma. */
const FUND=[["Vivienda",4000],["Vehículo",8000],["Margen vehículo",1500],["Fondo de emergencia",3000],["Mudanza",1500]];
const FUND_TOTAL=18000;

/* Proyecto logístico PUDO: la tarjeta queda bloqueada hasta este mes ("AAAA-MM"). */
const PUDO_FROM="2029-01";

/* Misiones iniciales de la empresa de papá (pestaña Proyectos futuros).
   o = dueño ("vero", "diego" o "A" = Ambos), t = título, xp, r = recurso, s = pasos. */
const FAM_SEED=[
 {id:"fam1",o:"A",t:"Documentar los datos actuales de la empresa",xp:60,r:"conocimientos",s:["Listar flota, rutas y clientes actuales","Recopilar ingresos y costos mensuales","Ordenar todo en un documento compartido"]},
 {id:"fam2",o:"A",t:"Entender cómo funciona la operación logística",xp:60,r:"conocimientos",s:["Acompañar una jornada completa de operación","Dibujar el flujo desde el pedido hasta la entrega","Anotar quién hace qué y con qué herramientas"]},
 {id:"fam3",o:"diego",t:"Investigar herramientas de logística",xp:60,r:"habilidades",s:["Listar herramientas de rutas, tracking y flota","Probar 2–3 y comparar funciones y precios","Resumir cuáles encajarían con la empresa"]},
 {id:"fam4",o:"vero",t:"Investigar competidores",xp:60,r:"conocimientos",s:["Identificar competidores directos e indirectos","Comparar servicios, cobertura y puntos fuertes","Detectar huecos que podríamos cubrir"]},
 {id:"fam5",o:"vero",t:"Analizar precios",xp:60,r:"conocimientos",s:["Reunir las tarifas actuales de la empresa","Reunir las tarifas de la competencia","Comparar márgenes y sacar conclusiones"]},
 {id:"fam6",o:"A",t:"Identificar problemas actuales",xp:60,r:"experiencia",s:["Hablar con papá y el equipo sobre sus dolores","Revisar retrasos, errores y costos ocultos","Priorizar los 3 problemas más importantes"]},
 {id:"fam7",o:"A",t:"Pensar posibles mejoras",xp:60,r:"experiencia",s:["Proponer una solución por cada problema priorizado","Estimar esfuerzo e impacto de cada una","Elegir las primeras mejoras a probar"]},
 {id:"fam8",o:"A",t:"Definir qué información necesitaríamos para construir nuestro propio negocio",xp:80,r:"conocimientos",s:["Listar los datos que faltan (demanda, costos, rutas)","Decidir cómo conseguir cada dato","Armar el checklist para el proyecto logístico"]}];

/* Plantillas del reto semanal para recuperar una vida, por recurso del hábito.
   {h} = nombre del hábito, {p} = nombre de la pareja. Puedes añadir más frases a cada lista. */
const RETOS={
 conocimientos:["Lee un artículo relacionado con «{h}» y explícaselo a {p} en 1 minuto","Busca un dato curioso sobre «{h}» y cuéntaselo a {p} en la cena"],
 habilidades:["Practica «{h}» 2 veces extra esta semana y enséñale a {p} lo que hiciste","Aprende un truco nuevo para «{h}» y muéstraselo a {p}"],
 experiencia:["Haz «{h}» junto a {p} una vez esta semana","Invita a {p} a acompañarte en «{h}» y cuéntale cómo te sentiste"],
 tiempo:["Haz «{h}» 3 días seguidos a la misma hora y avísale a {p} cada día","Reserva un hueco fijo en tu agenda para «{h}» y enséñaselo a {p}"],
 contactos:["Comparte con alguien lo que aprendiste con «{h}» y cuéntaselo a {p}","Recomiéndale a un amigo algo de «{h}» y cuéntale a {p} cómo fue"],
 dinero:["Revisa cuánto gastas en «{h}» y propón a {p} una forma de ahorrar","Anota tus gastos relacionados con «{h}» toda la semana y repásalos con {p}"]};

/* Ideas rápidas de tareas del hogar: [emoji, texto]. */
const HG_IDEAS=[["🧹","Barrer el suelo"],["🧽","Limpiar la cocina"],["🗑️","Sacar la basura"],["👕","Recoger la ropa del tendedero"],["🧺","Poner una lavadora"],["🍽️","Lavar los platos"],["🧴","Limpiar el baño"],["🧹","Pasar la aspiradora"],["🧼","Limpiar superficies"],["🛏️","Cambiar las sábanas"],["📦","Ordenar una zona de la casa"],["🪴","Regar las plantas"],["🧊","Limpiar el frigorífico"]];
