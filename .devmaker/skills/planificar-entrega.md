---
name: planificar-entrega
description: Cómo pasar de una idea a un plan de trabajo: problema, criterios de aceptación y rebanadas pequeñas que funcionen de punta a punta. Usar al empezar un proyecto o una funcionalidad grande, o cuando la petición es vaga, antes de escribir código.
---

# Planificar la entrega

Los proyectos casi siempre se tuercen por lo mismo: se empezó a escribir código sin saber qué se quería, y el alcance creció sobre la marcha. Esta skill obliga a pensar antes de tocar código, sin convertir la planificación en un trámite largo.

El tamaño del plan se ajusta a la tarea. Una función pequeña no necesita documento.

## 1. Entender el problema

Responder en pocas frases:

- Quién usa esto y qué intenta hacer.
- Qué pasa hoy sin ello (el dolor concreto).
- Qué queda fuera. Decirlo es tan importante como lo que entra.

Si alguna respuesta no está clara y no se puede deducir del proyecto, preguntar antes de seguir. Una pregunta a tiempo ahorra un rediseño.

## 2. Definir qué significa terminado

Escribir entre tres y siete criterios de aceptación, cada uno comprobable. "Al cerrar y reabrir la app, el elemento sigue ahí", no "funciona bien". Esa lista la usarán `revision-final` y, si procede, `romper-sistema`.

## 3. Mirar el riesgo

Identificar lo que aún no se sabe hacer: una librería nueva, un permiso del sistema, un formato de archivo, una integración. Esas partes van primero, como prueba corta (una "spike") con límite de tiempo, para que el fallo caro aparezca pronto.

## 4. Partir en rebanadas

Dividir el trabajo en rebanadas verticales: cada una recorre el camino completo (datos, lógica, interfaz) y deja algo que se puede probar y usar, aunque sea sencillo. Evitar las capas horizontales ("primero toda la base de datos, luego toda la interfaz"), porque no se sabe si funciona hasta el final.

Cada rebanada debe caber en una sesión de trabajo. Si no cabe, se parte más.

## 5. Orden y punto de corte

Ordenar las rebanadas por valor y riesgo. Marcar cuál es la versión mínima que ya sirve. Lo demás se decide después, con datos reales.

## 6. Dejar constancia

Guardar el plan en el proyecto (según lo que indique `documentacion`) o como lista de tareas. Incluir el problema, los criterios, las rebanadas y cada decisión tomada con su porqué en una línea, para no volver a discutirla.

## 7. Cuándo parar y preguntar

- Hay dos caminos técnicos con costes distintos y la elección es de quien pide.
- Una rebanada resulta mucho más grande de lo previsto: parar, reducir el alcance y proponerlo.
- Aparece una decisión difícil de deshacer: formato de datos ya guardados, nombre público, cambio de stack.

## Señales de alarma

- El plan no cabe en una pantalla.
- Ninguna rebanada se puede probar por sí sola.
- Se empieza a construir "por si acaso".
