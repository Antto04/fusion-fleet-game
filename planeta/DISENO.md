# Cosmos Colony. Documento de diseño

Nombre provisional, elegido por el autor. Icono: el acorazado básico sobre el mundo de pantanos (`iconos/`).

Los puntos marcados como **propuesta** aún no están confirmados.

## Decidido

- **Juego nuevo**, aparte de Fusion Fleet. No comparte partidas, guardado ni ranking.
- **Atacar a otro jugador apaga el escudo e impide encenderlo durante 4 horas**, se gane o se pierda. Cada ataque reinicia el plazo.
- **Dos modos:** libre, con progreso permanente, y online por temporadas de un mes, que empieza de cero cada vez. Se mantienen ligas y ranking.
- **Cazas:** nave principal para expediciones, ataque y defensa. Se montan con cinco piezas, como hasta ahora.
- **Cargueros, exploradores y acorazados:** 15 niveles, naves enteras (sin piezas), creadas con materias.
- **Astillero:** una bahía por tipo de nave. No tiene niveles: admite cualquier pieza y nave desde el principio.
- **🏭 Planta de procesamiento:** sustituye a los contenedores de materia. El jugador elige el tipo de nave; el nivel y las estrellas salen al azar con los pesos de Fusion Fleet. Los contenedores están listos al momento.
- **Laboratorio:** se conserva y tendrá más bonificaciones.
- **🏗️ Planificación:** los edificios no tienen niveles ni obras. Los mejora la mejor pieza de un tipo, suelta o montada, sin gastarla (ver «Edificios y piezas»).
- **Escudo planetario:** mientras está activo consume plasma, impide que se pierdan recursos y suma un bonus a la defensa: 5% de base y 1% por nivel de electrónica (6% con nivel 1 y 20% con nivel 15, a 3★).
- **Fusión de cargueros, exploradores y acorazados:** mismo tipo y nivel dan una nave de un nivel más. Se necesitan 2 en los niveles 1-5, 3 en los 6-10 y 4 en los 11-14; el 15 es el máximo.
- **Bahías:** 100 naves por tipo.
- **⚙️ Taller:** las naves averiadas se reparan solas y gratis, de una en una: 1 minuto en los niveles 1-5, 2 en los 6-10 y 3 en los 11-15, empezando por la más fuerte. Al instante, 1.000 aleaciones por nave, una a una o con «Reparar todas». El almacén admite 100.000 aleaciones.
- **Tiempos de misión:** los de Fusion Fleet. Ida de 5 minutos como máximo (5 × velocidad del sector / velocidad de la nave más lenta, con potenciador), 10 minutos de acción y la vuelta. Al retirarse o perder no hay acción, salvo en combate, asedio y hallazgo, donde perder también la incluye.
- **Plasma y aleaciones:** los traen los cargueros.

## Traído de Fusion Fleet

- Piezas: cinco tipos, 15 niveles, 5 estrellas, con las mismas tablas y pesos.
- Contenedores de piezas: 100 al empezar y 10 cada hora; también por 100 escombros.
- Fusión manual y automática, con sus escombros.
- Laboratorio: Proyecto Insignia (hasta 96 contenedores por hora) y Potenciador de flota. Aquí eligen solos tus mejores piezas, porque no se gastan.
- Ligas: mismos nombres, umbrales, imágenes y cálculo de poder (100 mejores cazas con potenciador).
- Tarjetas de nave, con una vista simplificada opcional, y selección directa de sector.
- Imágenes de piezas, cazas, contenedor, sectores, mundos y ligas.

## Observatorio

- Cada tanda trae 10 planetas con una calidad estimada; se escanea uno y los demás se pierden.
- Hace falta un explorador listo. Su escaneo decide la fiabilidad del informe (exacto con 120%: nivel 15 y 5★) y la calidad de los planetas.
- Cada estrella da un 5% más de escombros en misiones durante 12 horas y 20 naves abandonadas, que se desmontan en piezas.
- La tanda siguiente llega al terminar el bonus. A diferencia de Fusion Fleet, no caduca mientras no se escanee.

## Misiones

Cinco tipos: exploración, combate, transporte, asedio y hallazgo. Vuelan en flotillas de 10 naves, con 100 como máximo.

- **Requisitos:** todas las naves deben alcanzar la velocidad del sector. Combate y hallazgo piden 10 naves; exploración, una flotilla completa; transporte, un carguero (10 como máximo) con cazas de escolta; asedio, un acorazado.
- **Fases:** ida, informe de escaneo (combatir o retirarse), acción y regreso. Los resultados se recogen solos y quedan en Informes.
- **Combate por rondas** de Fusion Fleet, con el potenciador aplicado. Las naves vencidas vuelven averiadas en lugar de perderse.
- **Flota rival:** segura en combate, asedio y hallazgo; 6,6% por sector en exploración y 3% por sector en transporte.
- **Rescates:** cada flotilla completa y sin averías rescata un caza con un 30% (exploración) o un 20% (combate). Bahía de 10 huecos, con cola de espera.
- **Hallazgos:** cuestan 10 partes por número de sector; la exploración da tantas partes como el número del sector. Si te retiras, vuelven. Premio: una nave de élite con piezas del nivel del sector, en una bahía de 10 huecos.
- **Automatización:** repite la misión. Solo combate si no se prevén averías; se detiene si las hay, si falta algún requisito o a las 48 horas sin entrar. Con la bahía de rescate llena, desmonta los rescatados.
- El centro de mando limita las rutas a la vez, a diferencia de Fusion Fleet.

## Edificios y piezas

Rendimiento = nivel de la pieza × efecto de sus estrellas: 1★ −50%, 2★ −25%, 3★ sin cambios, 4★ +10%, 5★ +20%. Cuenta la pieza con mayor rendimiento (de 0 a 18).

| Edificio | Pieza | Efecto por punto de rendimiento | Estado |
|---|---|---|---|
| Escudo planetario | Electrónica | +1% de defensa sobre el 5% de base; +60 de depósito de plasma sobre 200 (gasto fijo: 12 por hora) | Decidido |
| Centro de mando | Propulsor | Una misión a la vez más cada 3 puntos; almacenes mayores | Propuesta |
| Planta de procesamiento | Motor | −2% de coste en materia; naves 6-10 desde 4 y 11-15 desde 8 | Propuesta |
| Taller | Chasis | +2% de aleaciones en los transportes | Propuesta |
| Observatorio | Alas | +1% de escaneo de planetas | Propuesta |

## Contenedores de naves

| Contenedor | Materia | Coste | Rendimiento de motor | Nivel de la nave |
|---|---|---|---|---|
| Básico | Base | 100 | 0 | 1-5 |
| Avanzado | Avanzada | 400 | 4 | 6-10 |
| Divino | Divina | 1.200 | 8 | 11-15 |

Pesos 100/60/30/15/5, para las estrellas y para el nivel dentro del grupo: 47,6%, 28,6%, 14,3%, 7,1% y 2,4%.

## Propuestas incluidas en el prototipo

- La flota inicial incluye un carguero.
- Las naves derrotadas quedan averiadas; no se pierden.
- Recibir un ataque también gasta plasma.
- Sin escudo, perder una defensa cuesta el 30% de escombros y aleaciones. Nunca se roban naves ni materias.
- Estrellas al fusionar, como en las piezas: gana la más repetida y, si no hay, la media a la baja.
- Si no hay aleaciones para todas, se reparan primero las naves más fuertes.
- Atacar exige 3 naves listas; máximo 10 ataques al día. Una victoria da el 30% de los recursos del rival si no tiene escudo.
- En el modo online llega un ataque cada 8-16 horas. La temporada dura 30 días de juego.

## Aleaciones

Un carguero de 3★ trae 70, 375, 919 o 1.637 en un sector igual a su nivel (1, 5, 10 y 15), con chasis sin bonus. Una reparación al instante cuesta siempre 1.000.

## Ritmo medido

`node planeta/simular.js 30 4`: 4 temporadas con un jugador automático que entra cada 3 horas entre las 8:00 y las 23:00, sin automatizar misiones. Con `14 2 online auto`, 2 partidas que además automatizan transporte, exploración y asedio.

| Día | Poder sin automatizar | Liga | Poder automatizando | Liga |
|---|---|---|---|---|
| 1 | 304.373 | Novatos de hierro | 284.751 | Novatos de hierro |
| 3 | 1.099.466 | Pilotos de bronce | 1.189.168 | Pilotos de bronce |
| 7 | 2.717.407 | Pilotos de plata | 3.091.378 | Pilotos de oro |
| 14 | 3.793.779 | Pilotos de oro | 4.580.480 | Comandantes de platino |
| 21 | 4.533.403 | Comandantes de platino | | |
| 30 | 5.138.317 | Comandantes de diamante | | |

Al automatizar, el almacén de aleaciones se llena entre los días 3 y 7. Con tan pocas partidas, las cifras son orientativas.

Es una estimación con decisiones sencillas: hay que contrastarla con partidas reales.

## Falta

- Servidor: jugadores reales, ranking y cuenta en la nube. Los rivales actuales son simulados.
- Reloj acelerado: se quitará al publicar.

## Por decidir

1. ¿Torretas como edificio propio, además del escudo?

## Archivos

- `reglas.js`: reglas y números, sin interfaz.
- `escena.js`: dibujos. `app.js`: interfaz. `estilo.css`: aspecto.
- `simular.js`: medición del ritmo. `pruebas.js`: comprobación de las reglas.

El prototipo guarda su partida con una clave propia y no toca las de Fusion Fleet.
- `img/`: imágenes extraídas de Fusion Fleet 11 (build 3), sin sombras. Las de cargueros, exploradores y acorazados son del autor.
