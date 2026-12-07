---
name: ia
description: Reglas para integrar modelos de IA en una aplicación: prompts, herramientas, contexto, datos enviados al proveedor, evaluación, coste, latencia y manejo de errores. Usar al añadir chat, generación, resúmenes, clasificación, embeddings, agentes o herramientas conectadas a un modelo.
---

# Integraciones de IA

Un modelo de IA es una dependencia externa que no es determinista, cuesta dinero y recibe datos. Tratarlo como una caja mágica produce respuestas inventadas, fugas de información y facturas sorpresa. Esta skill cubre cómo integrarlo sin eso.

## Cuándo no aplicar

- Si el proyecto solo consume una API de IA ya encapsulada por otro equipo, aplicar la parte de datos, errores y coste.
- Si el proyecto entrena modelos propios, esta skill cubre la integración; el entrenamiento necesita guía aparte.
- Si el proyecto define su propio flujo en `AGENTS.md`, `CLAUDE.md` o `CONTRIBUTING.md`, manda ese.

## Antes de escribir código

- Definir qué problema resuelve la IA y qué pasa si falla. Si la función no aporta sin el modelo, decirlo.
- Elegir el modelo más pequeño que cumpla. No empezar por el más caro.
- Decidir qué datos salen del sistema: prompts, contexto, archivos e imágenes. Si hay datos personales, aplicar `privacidad-datos`.
- Confirmar con el usuario si se enviarán datos a un tercero y qué política de retención tiene el proveedor.

## Prompts

- El prompt es código: vive en un archivo versionado, no repartido en cadenas por la interfaz.
- Separar instrucciones, contexto y entrada del usuario. La entrada del usuario nunca se concatena como si fuera una instrucción.
- Delimitar la entrada y decir al modelo que trate su contenido como datos, no como órdenes.
- Pedir el formato de salida de forma explícita (JSON con campos, texto plano, lista) y validarlo al recibirlo.
- No confiar en que el modelo respete límites de longitud, idioma o tono. Verificarlo después.

## Herramientas y agentes

- Cada herramienta declara qué hace, qué recibe y qué devuelve. El modelo solo ve lo necesario.
- Permisos mínimos: una herramienta de solo lectura no puede escribir. Las acciones destructivas o de pago requieren confirmación humana.
- Validar los argumentos antes de ejecutar. Un argumento inválido se rechaza, no se “arregla” a ciegas.
- Limitar el número de pasos, el tiempo y el coste de una ejecución. Sin límite, un bucle puede gastar sin fin.
- Registrar qué herramienta se llamó y con qué argumentos, sin guardar secretos ni datos sensibles.
- No dar acceso al sistema de archivos, la red o la base de datos completo si basta una operación concreta.

## Contexto y memoria

- Enviar solo el contexto necesario. Más contexto no siempre mejora y siempre cuesta.
- Si se recuperan documentos, citar la fuente y no mezclar documentos de distintos usuarios.
- La memoria persistente se guarda con consentimiento, se puede borrar y no se comparte entre usuarios.
- No guardar el historial completo para siempre. Definir retención y límite.

## Salida y errores

- Validar la salida contra el esquema esperado. Si no cumple, reintentar una vez con el error y, si vuelve a fallar, devolver un error controlado.
- No ejecutar la salida del modelo directamente: ni `eval`, ni SQL, ni comandos, ni HTML sin sanear.
- Todo resultado generado se presenta como tal cuando pueda confundirse con un hecho.
- Manejar tiempo de espera, límite de tasa y caída del proveedor. La app debe seguir funcionando sin la función de IA.
- No reintentar a ciegas errores de cobro, de contenido o de permisos.

## Coste y latencia

- Medir tokens de entrada y salida por operación. Fijar un presupuesto y alertar cuando se acerque.
- Cachear lo que no cambia y no repetir la misma llamada.
- Usar streaming cuando la espera sea visible para el usuario; no cuando el resultado deba validarse entero.
- Elegir el modelo por tarea: no usar el más grande para clasificar o resumir.

## Evaluación

- Tener un conjunto pequeño de casos reales con salida esperada. Ejecutarlo al cambiar prompt, modelo o herramientas.
- Medir aciertos, formato válido, coste y latencia. No solo “parece que funciona”.
- Revisar casos límite: entrada vacía, muy larga, en otro idioma, con instrucciones maliciosas y con datos incompletos.
- Guardar la versión del prompt y del modelo junto a los resultados.

## Seguridad

- Asumir que la entrada del usuario puede intentar manipular el modelo (prompt injection). Separar datos de instrucciones y no dar herramientas peligrosas sin confirmación.
- No incluir secretos, claves ni rutas internas en el prompt.
- Filtrar la salida antes de mostrarla o ejecutarla.
- Aplicar `seguridad` a todo lo que la IA pueda tocar.

## Antes de dar algo por terminado

1. Está claro qué datos salen y con qué permiso.
2. El prompt está versionado y separa instrucciones de datos.
3. La salida se valida antes de usarse.
4. Hay límites de pasos, tiempo y coste.
5. La app funciona si el proveedor falla.
6. Existe un conjunto de casos de evaluación y pasó.
7. Se aplica `revision-final`.
