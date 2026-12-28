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

## Contenedores de naves

| Contenedor | Materia | Coste | Planta | Nivel de la nave |
|---|---|---|---|---|
| 1 | 2,6 | 2,1 | 241.252 | Novatos de hierro |
| 3 | 4,6 | 4,2 | 889.860 | Novatos de hierro |
| 7 | 10,9 | 10,2 | 2.345.860 | Pilotos de plata |
| 14 | 13,6 | 13,2 | 3.655.240 | Pilotos de oro |
| 21 | 14,8 | 14,3 | 4.398.336 | Comandantes de platino |
| 30 | 15,0 | 15,0 | 5.151.005 | Comandantes de diamante |

Es una estimación con decisiones sencillas: hay que contrastarla con partidas reales.

## Falta

- Servidor: jugadores reales, ranking y cuenta en la nube. Los rivales actuales son simulados.
- Hallazgos y rescates.
- Automatización de misiones.
- Ilustraciones de cargueros, exploradores y acorazados al estilo de los cazas: ahora son dibujos vectoriales. Las aportará el autor.
- Reloj acelerado: se quitará al publicar.

## Por decidir

1. Nombre del juego.
2. ¿Torretas como edificio propio, además del escudo?

## Archivos

- `reglas.js`: reglas y números, sin interfaz.
- `escena.js`: dibujos. `app.js`: interfaz. `estilo.css`: aspecto.
- `simular.js`: medición del ritmo. `pruebas.js`: comprobación de las reglas.

El prototipo guarda su partida con una clave propia y no toca las de Fusion Fleet.
- `img/`: imágenes extraídas de Fusion Fleet 11 (build 3), sin sombras.
