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
- **Escudo planetario:** consume plasma y protege de ataques offline en el modo online.
- **⚙️ Taller:** repara naves averiadas con aleaciones.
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
- La flota inicial incluye un carguero, y hay una reparación gratuita cuatro veces más lenta: el jugador nunca se bloquea.
- Una nave de nivel superior al astillero se guarda hasta que este se mejore.
- Las naves derrotadas quedan averiadas; no se pierden.
- El escudo absorbe del 50% al 95% según su nivel y gasta plasma cada hora.
- Un ataque sin escudo roba el 30% de escombros y aleaciones. Nunca roba naves ni materias.

## Ritmo medido

`node planeta/simular.js 30 30`: 30 partidas con un jugador automático que entra cada 3 horas entre las 8:00 y las 23:00.

| Día | Centro de mando | Media de los otros edificios (aprox.) |
|---|---|---|
| 1 | 2,2 | 1,9 |
| 7 | 7,1 | 6,8 |
| 14 | 11,1 | 10,8 |
| 21 | 13,1 | 12,9 |
| 30 | 14,7 | 14,2 |

Un jugador constante llega casi al máximo al final de la temporada. Es una estimación con reglas de decisión sencillas: hay que contrastarla con partidas reales. Para el modo libre los tiempos deberían ser más largos.

**Pendiente de equilibrar:** a partir del día 21 sobran escombros y aleaciones, y hacia la mitad del mes se acumulan unas 40 naves averiadas.

## Fuera del prototipo

Piezas y fusión de los cazas, laboratorio, mundos explorables, ligas, ranking, ataques reales entre jugadores, cuenta en la nube y torretas.

## Por decidir

1. ¿Se podrán fusionar cargueros, exploradores y acorazados repetidos?
2. ¿El escudo se apaga al atacar a otro jugador?
3. ¿Torretas como edificio propio, además del escudo?
4. ¿Es un juego nuevo o sustituirá a Fusion Fleet, conservando las partidas del modo libre?

## Archivos

- `reglas.js`: reglas y números, sin interfaz.
- `escena.js`: dibujos. `app.js`: interfaz. `estilo.css`: aspecto.
- `simular.js`: medición del ritmo.

El prototipo guarda su partida con una clave propia y no toca las de Fusion Fleet.
