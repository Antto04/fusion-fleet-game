# Fusion Fleet: planeta. Documento de diseño

Los puntos marcados como **propuesta** aún no están confirmados.

## Decidido

- **Juego nuevo**, aparte de Fusion Fleet. No comparte partidas, guardado ni ranking.
- **Atacar a otro jugador apaga el escudo e impide encenderlo durante 4 horas**, se gane o se pierda. Cada ataque reinicia el plazo.
- **Dos modos:** libre, con progreso permanente, y online por temporadas de un mes, que empieza de cero cada vez. Se mantienen ligas y ranking.
- **Cazas:** nave principal para expediciones, ataque y defensa. Se montan con cinco piezas, como hasta ahora.
- **Cargueros, exploradores y acorazados:** 15 niveles, naves enteras (sin piezas), creadas con materias.
- **Astillero:** una bahía por tipo de nave. Su nivel marca el nivel máximo de las naves.
- **🏭 Planta de procesamiento:** sustituye a los contenedores de materia. El jugador elige el tipo de nave; el nivel y las estrellas salen al azar con los pesos de Fusion Fleet.
- **Laboratorio:** se conserva y tendrá más bonificaciones.
- **🏗️ Planificación:** mejora todas las infraestructuras.
- **Escudo planetario:** mientras está activo consume plasma, impide que se pierdan recursos y suma un bonus moderado a la defensa.
- **Fusión de cargueros, exploradores y acorazados:** mismo tipo y nivel dan una nave de un nivel más. Se necesitan 2 en los niveles 1-5, 3 en los 6-10 y 4 en los 11-14; el 15 es el máximo.
- **Bahías:** 100 naves por tipo. El taller admite 500, así que cabe toda la flota.
- **⚙️ Taller:** "Reparar todas" arregla toda la flota a la vez en una hora, gratis. Con aleaciones, al instante; el coste depende del nivel.
- **Plasma y aleaciones:** los traen los cargueros.

## Traído de Fusion Fleet

- Piezas: cinco tipos, 15 niveles, 5 estrellas, con las mismas tablas y pesos.
- Contenedores de piezas: 100 al empezar y 10 cada hora; también por 100 escombros.
- Fusión manual y automática, con sus escombros.
- Laboratorio: Proyecto Insignia (hasta 96 contenedores por hora) y Potenciador de flota. Aquí eligen solos tus mejores piezas, porque no se gastan.
- Ligas: mismos nombres, umbrales, imágenes y cálculo de poder (100 mejores cazas con potenciador).
- Imágenes de piezas, cazas, contenedor, sectores y ligas.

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
- Una nave de nivel superior al astillero se guarda hasta que este se mejore.
- Las naves derrotadas quedan averiadas; no se pierden.
- Bonus de defensa del escudo: del 5% (nivel 1) al 19% (nivel 15). Recibir un ataque también gasta plasma.
- Sin escudo, perder una defensa cuesta el 30% de escombros y aleaciones. Nunca se roban naves ni materias.
- Estrellas al fusionar, como en las piezas: gana la más repetida y, si no hay, la media a la baja.
- Cada nivel del taller abarata un 3% la reparación instantánea, porque la hora y las 500 plazas son fijas.
- Si no hay aleaciones para todas, se reparan primero las naves más fuertes.

- El astillero limita el nivel de las piezas que se montan. Las de nivel superior se guardan, se fusionan o sirven en el laboratorio.
- Un propulsor más rápido acorta los viajes; un escaneo mejor reduce las averías.
- Atacar exige 3 naves listas; máximo 10 ataques al día. Una victoria da el 30% de los recursos del rival si no tiene escudo.
- En el modo online llega un ataque cada 8-16 horas. La temporada dura 30 días de juego.

## Aleaciones

| Nivel | Reparar un caza | Reparar un acorazado | Trae un carguero de 3★ |
|---|---|---|---|
| 1 | 15 | 45 | 45 |
| 5 | 197 | 591 | 241 |
| 10 | 597 | 1.791 | 591 |
| 15 | 1.142 | 3.427 | 1.052 |

Costes con el taller a nivel 1; carga por viaje a un sector igual al nivel. El jugador simulado paga al instante un 59% de las reparaciones y espera la hora en el resto.

## Ritmo medido

`node planeta/simular.js 30 40`: 40 temporadas con un jugador automático que entra cada 3 horas entre las 8:00 y las 23:00. Poder medio y liga que le corresponde.

| Día | Centro de mando | Otros edificios | Poder | Liga |
|---|---|---|---|---|
| 1 | 2,5 | 1,9 | 6.788 | Sin liga |
| 3 | 4,4 | 3,9 | 58.444 | Sin liga |
| 7 | 9,5 | 9,1 | 383.783 | Sin liga |
| 14 | 12,9 | 12,4 | 1.399.893 | Pilotos de bronce |
| 21 | 14,0 | 13,8 | 2.702.085 | Pilotos de plata |
| 30 | 15,0 | 14,8 | 3.977.397 | Pilotos de oro |

Es una estimación con decisiones sencillas: hay que contrastarla con partidas reales.

## Falta

- Servidor: jugadores reales, ranking y cuenta en la nube. Los rivales actuales son simulados.
- Mundos explorables, hallazgos y rescates.
- Automatización de misiones.
- Ilustraciones de cargueros, exploradores y acorazados al estilo de los cazas: ahora son dibujos vectoriales.
- Reloj acelerado: se quitará al publicar.

## Por decidir

1. Nombre del juego.
2. ¿Torretas como edificio propio, además del escudo?

## Archivos

- `reglas.js`: reglas y números, sin interfaz.
- `escena.js`: dibujos. `app.js`: interfaz. `estilo.css`: aspecto.
- `simular.js`: medición del ritmo. `pruebas.js`: comprobación de las reglas.

El prototipo guarda su partida con una clave propia y no toca las de Fusion Fleet.
- `img/`: imágenes extraídas de Fusion Fleet.
