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
- **🏗️ Planificación:** los edificios no tienen niveles ni obras. Los mejoran tus piezas de un tipo, y hacen falta 5 (ver «Edificios y piezas»).
- **Puesto de mando:** no necesita piezas y no limita las misiones a la vez.
- **Escudo planetario:** encendido, frena cualquier ataque y gasta 100 de plasma por hora. El almacén es de 10.000 y se empieza con él lleno. Las alas refuerzan la vida y el ataque de las naves que defienden sin escudo: 5% de base y 1% por nivel.
- **Vegetación:** el suelo pasa de rojo a verde y brotan plantas según el nivel medio de los edificios.
- **Cielo:** con ese mismo nivel desaparece el polvo, el aire se vuelve azul y el planeta anillado se ve más nítido. La luz sigue la hora del dispositivo: amanece hacia las 7:00, anochece entre las 19:30 y las 21:30, y de noche salen las estrellas y se encienden las ventanas.
- **Bahías:** muestran siempre datos base; el potenciador solo se ve en las misiones y en el informe de escaneo.
- **Inicio:** un caza, un carguero, un explorador y un acorazado de nivel 1 y 3★, sin misiones en marcha.
- **Fusión de cargueros, exploradores y acorazados:** mismo tipo y nivel dan una nave de un nivel más. Se necesitan 2 en los niveles 1-5, 3 en los 6-10 y 4 en los 11-14; el 15 es el máximo.
- **Bahías:** 100 naves por tipo.
- **⚙️ Taller:** las naves averiadas se reparan solas y gratis, de una en una: 1 minuto en los niveles 1-5, 2 en los 6-10 y 3 en los 11-15, empezando por la más fuerte. Cada nivel de chasis lo acorta un 2%. Al instante, 100 aleaciones por nave, una a una o con «Reparar todas». El almacén admite 10.000 aleaciones: las 100 naves.
- **Tiempos de misión:** los cazas, como en Fusion Fleet: ida de 5 minutos como máximo (5 × velocidad del sector / velocidad de la nave más lenta, con potenciador), 10 de acción y la vuelta. El transporte sigue los mismos tiempos. Investigación y asedio duran una hora: 5 + 50 + 5.
- **Plasma y aleaciones:** los traen los cargueros.

## Traído de Fusion Fleet

- Piezas: cinco tipos, 15 niveles, 5 estrellas, con las mismas tablas y pesos.
- Contenedores de piezas: 100 al empezar y 10 cada 4 horas; también por 100 escombros.
- Fusión manual y automática, con sus escombros.
- Laboratorio: Proyecto Insignia (hasta 96 contenedores cada 4 horas) y Potenciador de flota. Aquí eligen solos tus mejores piezas, porque no se gastan.
- Ligas: mismos nombres, umbrales, imágenes y cálculo de poder (100 mejores cazas con potenciador).
- Tarjetas de nave, con una vista simplificada opcional, y selección directa de sector.
- Imágenes de piezas, cazas, contenedor, sectores, mundos y ligas.

## Botones de la cabecera

Como en Fusion Fleet (`menu.js`): ayuda de la pantalla actual, consejos, guardado, ajustes de color y perfil.

- **Guardado:** archivo con sello que detecta cambios, también como texto, y 3 copias automáticas, una por hora. A los 3 días sin guardar un archivo aparece un aviso.
- **Ajustes:** color de la interfaz, líneas de los bloques y tinte. Cada modo guarda los suyos.
- **Perfil:** nombre, fecha de inicio, liga, poder y las 5 mejores insignias. Se comparte entre los dos modos.

## Observatorio

- Cada tanda trae 10 planetas con una calidad estimada; se escanea uno y los demás se pierden.
- El escáner es tu electrónica, como en Fusion Fleet, con la regla de las 5 piezas; no hace falta ninguna nave. Decide la fiabilidad del informe (exacto con 120%: nivel 15 y 5★) y la calidad de los planetas.
- Cada estrella da un 5% más de escombros en misiones durante 12 horas y 20 naves abandonadas, que se desmontan en piezas.
- La tanda siguiente llega al terminar el bonus. Si no se escanea ningún planeta en 12 horas, caducan y hay que pulsar «Restablecer hora de escaneo».

## Misiones

Cada una admite solo un tipo de nave, en flotillas de 10 y con 100 naves como máximo. Todas deben alcanzar la velocidad del sector; los exploradores, su nivel.

| Misión | Nave | Rival | Recompensa |
|---|---|---|---|
| Exploración | Cazas, una flotilla completa | 6,6% por sector | Una pieza por flotilla según la insignia, materia, partes de hallazgo y rescates (30%) |
| Combate | Cazas, 10 | Siempre | Escombros, materia y rescates (20%) |
| Hallazgo | Cazas, 10, y partes | Flota de élite | Nave del nivel del sector, escombros y materia |
| Transporte | Cargueros | No | Plasma o aleaciones: 5 × nivel × estrellas por carguero, en cualquier sector |
| Investigación | Exploradores | No | Por explorador: una pieza con probabilidad igual a su escaneo en exploración, y una nave abandonada igual a su escaneo en combate |
| Asedio | Acorazados | Los mismos que en combate | Como el combate, con los escombros × 10 si se gana |

- **Cazas:** enemigos, escombros y materia son los de Fusion Fleet. Escombros: 5 × nivel de cada rival destruido, +5% por sector (sin ese extra en exploración), también en la derrota. Materia: 10 × (sector − 1) más 0-20; 80 + 20 × (sector − 6) más 0-40; 400 + 100 × (sector − 11) más 0-200.
- **Acorazados:** las estadísticas de un caza con sus cinco piezas de ese nivel y estrellas, con la vida y el ataque × 10.
- **Fases:** ida, informe de escaneo (combatir o retirarse) si hay rival, acción y regreso. Los resultados se recogen solos y quedan en Informes.
- **Averías:** las naves vencidas vuelven averiadas en lugar de perderse.
- **Exploradores:** sus únicas estadísticas son los dos escaneos de Fusion Fleet según nivel y estrellas (exploración 52-100% y combate 4-100%, por el multiplicador de estrellas). Desde el 100% el hallazgo es seguro. No luchan ni defienden. El sector pide exploradores de su mismo nivel o superior.
- **Naves abandonadas:** los cuatro tipos, a partes iguales, con los pesos de nivel y estrellas de Fusion Fleet y sin superar el nivel del sector; en los cazas se sortea cada pieza. Los cazas van a la bahía de rescate y las demás a la suya. Si no caben, se convierten en piezas o escombros.
- **Automatización:** repite la misión. Solo combate si no se prevén averías; se detiene si las hay, si falta algún requisito o a las 48 horas sin entrar.

## Edificios y piezas

Cada edificio usa tus mejores piezas de un tipo, sueltas o montadas, sin gastarlas. Hacen falta 5: cuenta la quinta mejor. Las estrellas cambian el rendimiento: 1★ −50%, 2★ −25%, 3★ sin cambios, 4★ +10%, 5★ +20%.

| Edificio | Piezas | Efecto |
|---|---|---|
| Escudo planetario | Alas | 5% de defensa y +1% por nivel |
| Taller | Chasis | −2% de tiempo de reparación por nivel |
| Observatorio | Electrónica | Escaneo de Fusion Fleet: del 26% (nivel 1, 1★) al 120% (nivel 15, 5★), con informes exactos |
| Planta | Motores | 5 motores de nivel 1-5, 6-10 u 11-15 (o superior) permiten crear naves de ese grupo. No cuentan las estrellas |
| Puesto de mando | Ninguna | Misiones sin límite |

Almacenes fijos: 100.000.000 de escombros y 2.000, 10.000 y 50.000 de cada materia (los de Fusion Fleet), 10.000 aleaciones y 10.000 de plasma.

## Contenedores de naves

| Contenedor | Materia | Coste | 5 motores de nivel | Nivel de la nave |
|---|---|---|---|---|
| Básico | Base | 100 | 1 | 1-5 |
| Avanzado | Avanzada | 400 | 6 | 6-10 |
| Divino | Divina | 1.200 | 11 | 11-15 |

Pesos 100/60/30/15/5, para las estrellas y para el nivel dentro del grupo: 47,6%, 28,6%, 14,3%, 7,1% y 2,4%.

## Propuestas incluidas en el prototipo

- La flota inicial incluye un carguero.
- Las naves derrotadas quedan averiadas; no se pierden.
- **Flotas enemigas (los dos modos):** cada 5 minutos se sortea si viene una, y la probabilidad sube un 1% cada vez hasta que llega. De media, una por hora. El escudo las frena sin coste.
- **Composición:** se forman como en un combate de los sectores 1-15, elegido con los pesos de nivel de las piezas. Los niveles altos son raros.
- **Escaneo:** la mejor electrónica del jugador, montada o suelta y con el potenciador, escanea cada nave enemiga con su % de probabilidad. El informe compara las flotas y prevé el resultado.
- **Defensa:** tardan de 1 a 5 minutos en llegar. Defienden los cazas y acorazados libres. Las misiones automáticas de esas naves que puedan volver a tiempo se pausan y luego siguen donde estaban; las manuales no se interrumpen. Se puede encender el escudo antes de que lleguen.
- **Resultado:** los rivales destruidos dan sus escombros. Perder cuesta el 10% de escombros y aleaciones; nunca naves ni materias. Las averiadas van al taller.
- Estrellas al fusionar, como en las piezas: gana la más repetida y, si no hay, la media a la baja.
- Si no hay aleaciones para todas, se reparan primero las naves más fuertes.
- Atacar exige 3 naves listas; máximo 10 ataques al día. Una victoria da el 30% de los recursos del rival si no tiene escudo.
- La temporada dura 30 días de juego.

## Ritmo medido

`node planeta/simular.js 30 2`: 2 temporadas con un jugador automático que entra cada 3 horas entre las 8:00 y las 23:00, sin automatizar misiones. Con `14 1 online auto`, una partida que las automatiza, salvo combates y hallazgos.

| Día | Poder sin automatizar | Liga | Poder automatizando | Liga |
|---|---|---|---|---|
| 1 | 112.181 | Novatos de hierro | 184.316 | Novatos de hierro |
| 3 | 603.252 | Novatos de hierro | 1.318.295 | Pilotos de bronce |
| 7 | 1.785.257 | Pilotos de bronce | 3.664.496 | Pilotos de oro |
| 14 | 3.173.889 | Pilotos de oro | 5.611.321 | Comandantes de diamante |
| 21 | 3.912.091 | Pilotos de oro | | |
| 30 | 4.464.465 | Comandantes de platino | | |

Con tan pocas partidas, las cifras son orientativas.

Es una estimación con decisiones sencillas: hay que contrastarla con partidas reales.

## Falta

- Servidor: jugadores reales, ranking y cuenta en la nube. Los rivales actuales son simulados.

## Por decidir

1. ¿Torretas como edificio propio, además del escudo?

## Archivos

- `reglas.js`: reglas y números, sin interfaz.
- `escena.js`: dibujos. `app.js`: interfaz. `estilo.css`: aspecto.
- `simular.js`: medición del ritmo. `pruebas.js`: comprobación de las reglas.

El prototipo guarda su partida con una clave propia y no toca las de Fusion Fleet.
- `img/`: imágenes extraídas de Fusion Fleet 11 (build 3), sin sombras. Las de cargueros, exploradores y acorazados son del autor.
