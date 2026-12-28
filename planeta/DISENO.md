# Fusion Fleet: planeta. Documento de diseño

Los puntos marcados como **propuesta** aún no están confirmados.

## Decidido

- **Juego nuevo**, aparte de Fusion Fleet. No comparte partidas, guardado ni ranking.
- **Atacar a otro jugador apaga el escudo e impide encenderlo durante 4 horas**, se gane o se pierda. Cada ataque reinicia el plazo.
- **Dos modos:** libre, con progreso permanente, y online por temporadas de un mes, que empieza de cero cada vez. Se mantienen ligas y ranking.
- **Cazas:** nave principal para expediciones, ataque y defensa. Se montan con cinco piezas, como hasta ahora.
- **Cargueros, exploradores y acorazados:** 15 niveles, naves enteras (sin piezas), creadas con materias.
- **Astillero:** una bahía por tipo de nave. No tiene niveles: admite cualquier pieza y nave desde el principio.
- **🏭 Planta de procesamiento:** sustituye a los contenedores de materia. El jugador elige el tipo de nave; el nivel y las estrellas salen al azar con los pesos de Fusion Fleet.
- **Laboratorio:** se conserva y tendrá más bonificaciones.
- **🏗️ Planificación:** mejora el centro de mando, la planta, el taller y el escudo, y muestra qué se gana con cada nivel.
- **Escudo planetario:** mientras está activo consume plasma, impide que se pierdan recursos y suma un bonus a la defensa, del 6% (nivel 1) al 20% (nivel 15).
- **Fusión de cargueros, exploradores y acorazados:** mismo tipo y nivel dan una nave de un nivel más. Se necesitan 2 en los niveles 1-5, 3 en los 6-10 y 4 en los 11-14; el 15 es el máximo.
- **Bahías:** 100 naves por tipo. El taller admite 500, así que cabe toda la flota.
- **⚙️ Taller:** "Reparar todas" arregla toda la flota a la vez, gratis: 60 minutos con el taller a nivel 1 y 18 a nivel 15. Con aleaciones, al instante; el coste depende del nivel de la nave y baja un 3% por nivel del taller.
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

## Contenedores de naves

| Contenedor | Materia | Coste | Planta | Nivel de la nave |
|---|---|---|---|---|
| Básico | Base | 100 | 1 | 1-5 |
| Avanzado | Avanzada | 400 | 4 | 6-10 |
| Divino | Divina | 1.200 | 8 | 11-15 |

Pesos 100/60/30/15/5, para las estrellas y para el nivel dentro del grupo: 47,6%, 28,6%, 14,3%, 7,1% y 2,4%.

## Propuestas incluidas en el prototipo

- El centro de mando limita el nivel de los demás edificios.
- La flota inicial incluye un carguero.
- Las naves derrotadas quedan averiadas; no se pierden.
- Recibir un ataque también gasta plasma.
- Sin escudo, perder una defensa cuesta el 30% de escombros y aleaciones. Nunca se roban naves ni materias.
- Estrellas al fusionar, como en las piezas: gana la más repetida y, si no hay, la media a la baja.
- Si no hay aleaciones para todas, se reparan primero las naves más fuertes.
- Un propulsor más rápido acorta los viajes; un escaneo mejor reduce las averías.
- Atacar exige 3 naves listas; máximo 10 ataques al día. Una victoria da el 30% de los recursos del rival si no tiene escudo.
- En el modo online llega un ataque cada 8-16 horas. La temporada dura 30 días de juego.

## Aleaciones

| Nivel | Reparar un caza | Reparar un acorazado | Trae un carguero de 3★ |
|---|---|---|---|
| 1 | 15 | 45 | 70 |
| 5 | 197 | 591 | 375 |
| 10 | 597 | 1.791 | 919 |
| 15 | 1.142 | 3.427 | 1.637 |

Costes con el taller a nivel 1; carga por viaje a un sector igual al nivel. El jugador simulado paga al instante una parte pequeña de las reparaciones y espera en el resto.

## Ritmo medido

`node planeta/simular.js 30 12`: 12 temporadas con un jugador automático que entra cada 3 horas entre las 8:00 y las 23:00. Poder medio y liga que le corresponde.

| Día | Centro de mando | Otros edificios | Poder | Liga |
|---|---|---|---|---|
| 1 | 3,0 | 2,3 | 228.221 | Novatos de hierro |
| 3 | 6,3 | 5,7 | 988.124 | Novatos de hierro |
| 7 | 9,1 | 8,4 | 2.376.736 | Pilotos de plata |
| 14 | 11,3 | 11,0 | 3.533.456 | Pilotos de oro |
| 21 | 12,6 | 12,1 | 4.183.481 | Comandantes de platino |
| 30 | 13,3 | 12,9 | 4.765.810 | Comandantes de platino |

Es una estimación con decisiones sencillas: hay que contrastarla con partidas reales.

## Falta

- Servidor: jugadores reales, ranking y cuenta en la nube. Los rivales actuales son simulados.
- Reloj acelerado: se quitará al publicar.

## Por decidir

1. Nombre del juego.
2. ¿Torretas como edificio propio, además del escudo?

## Archivos

- `reglas.js`: reglas y números, sin interfaz.
- `escena.js`: dibujos. `app.js`: interfaz. `estilo.css`: aspecto.
- `simular.js`: medición del ritmo. `pruebas.js`: comprobación de las reglas.

El prototipo guarda su partida con una clave propia y no toca las de Fusion Fleet.
- `img/`: imágenes extraídas de Fusion Fleet 11 (build 3), sin sombras. Las de cargueros, exploradores y acorazados son del autor.
