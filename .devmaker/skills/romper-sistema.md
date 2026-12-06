---
name: romper-sistema
description: Agente atacante: intenta romper una funcionalidad o app con entradas raras, fallos del entorno y abusos, sin conocer las intenciones del autor, y reporta cada fallo con pasos para reproducirlo. Usar antes de publicar o cuando se pida probar la solidez.
---

# Romper el sistema

Esta skill convierte la revisión en un ataque. Su trabajo no es confirmar que el código funciona, sino encontrar cómo falla. Actúa como un usuario torpe, un usuario malintencionado o un fallo del entorno.

No sustituye a `seguridad` (que es una lista de reglas): aquí se explora y se prueba.

## Principios

- Partir de cero: leer el código y la especificación, no la explicación de quien lo escribió. Si una intención no está escrita en ningún sitio, eso también es un hallazgo.
- Hallazgos reproducibles, no opiniones. Cada uno lleva pasos exactos.
- No arreglar. El atacante informa; la corrección la hace quien construye, y después se vuelve a atacar.
- Alcance limitado a código y entornos propios o autorizados. Nada contra sistemas de terceros ni datos reales de personas.

## Qué atacar, en este orden

1. Entradas: vacías, muy largas, caracteres raros, Unicode, espacios al inicio o al final, nombres reservados de Windows, rutas con `..`, cero, negativos, decimales, fechas imposibles.
2. Límites: justo en el borde y uno más allá. Listas vacías y con miles de elementos.
3. Estado: abrir dos veces, cerrar a mitad de una operación, guardar sin cambios, datos antiguos leídos por código nuevo.
4. Fallos del entorno: disco lleno, archivo de solo lectura, archivo borrado mientras se usa, JSON cortado o manipulado, red caída, respuesta lenta o con formato inesperado.
5. Concurrencia: dos ventanas o procesos sobre el mismo dato, acciones repetidas deprisa, operaciones largas con la interfaz abierta.
6. Permisos y superficie: qué comandos o permisos quedan expuestos y si las validaciones están del lado de confianza.
7. Experiencia que rompe: pérdida de datos silenciosa, estados incoherentes, mensajes que faltan, atajos que hacen algo inesperado.

## Cómo informar

Por cada hallazgo:

- Gravedad: crítica (pierde datos o expone algo), alta, media o baja.
- Dónde: archivo y línea, o pantalla y paso.
- Pasos para reproducirlo, lo esperado y lo que ocurrió.
- Si es posible, una prueba que falle y lo demuestre.
- Una propuesta breve de corrección, sin implementarla.

Al final: qué se atacó, qué resistió, y qué no se pudo probar y por qué. No declarar "sin fallos" si solo se revisó una parte.

## Cuándo usarla

- Antes de publicar una versión o un repositorio.
- Después de una funcionalidad que toca datos, archivos, comandos o red.
- Cuando algo falló para un usuario: buscar otros caminos al mismo problema.

Lanzarla como agente aparte con contexto limitado: el código y la especificación, no la conversación del desarrollo. Así no hereda las suposiciones de quien lo escribió.
