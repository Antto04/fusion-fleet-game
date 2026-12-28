# Fusion Fleet: planeta. Documento de diseño

Los puntos marcados como **propuesta** aún no están confirmados.

## Decidido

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

## Aleaciones

| Nivel | Reparar un caza | Reparar un acorazado | Trae un carguero de 3★ |
|---|---|---|---|
| 1 | 15 | 45 | 45 |
| 5 | 197 | 591 | 241 |
| 10 | 597 | 1.791 | 591 |
| 15 | 1.142 | 3.427 | 1.052 |

Costes con el taller a nivel 1; carga por viaje a un sector igual al nivel. El jugador simulado paga al instante un 59% de las reparaciones y espera la hora en el resto.

## Ritmo medido

`node planeta/simular.js 30 60`: 60 partidas con un jugador automático que entra cada 3 horas entre las 8:00 y las 23:00.

| Día | Centro de mando | Media de los otros edificios (aprox.) |
|---|---|---|
| 1 | 2,3 | 1,9 |
| 7 | 8,4 | 7,8 |
| 14 | 11,6 | 11,2 |
| 21 | 13,5 | 13,0 |
| 30 | 14,9 | 14,3 |

Un jugador constante llega casi al máximo al final de la temporada. Es una estimación con reglas de decisión sencillas: hay que contrastarla con partidas reales. Para el modo libre los tiempos deberían ser más largos.

**Pendiente de equilibrar:** desde el día 21 sobran escombros.

## Fuera del prototipo

Piezas y fusión de los cazas, laboratorio, mundos explorables, ligas, ranking, ataques reales entre jugadores, cuenta en la nube y torretas.

## Por decidir

1. ¿El escudo se apaga al atacar a otro jugador? Si no, quien tenga plasma suficiente nunca pierde recursos.
2. ¿Torretas como edificio propio, además del escudo?
3. ¿Es un juego nuevo o sustituirá a Fusion Fleet, conservando las partidas del modo libre?

## Archivos

- `reglas.js`: reglas y números, sin interfaz.
- `escena.js`: dibujos. `app.js`: interfaz. `estilo.css`: aspecto.
- `simular.js`: medición del ritmo. `pruebas.js`: comprobación de las reglas.

El prototipo guarda su partida con una clave propia y no toca las de Fusion Fleet.
