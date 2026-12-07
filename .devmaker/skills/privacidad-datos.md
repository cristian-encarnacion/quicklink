---
name: privacidad-datos
description: "Reglas para manejar datos personales en cualquier proyecto: qué datos se piden, para qué, cómo se guardan, cuánto tiempo se conservan y cómo se borran. Usar al crear formularios, tablas o registros con datos de clientes o usuarios, al exportar datos, al diseñar copias de seguridad o al preparar un proyecto que maneje información de personas."
---

# Privacidad de datos

Dato personal es cualquier información que identifica o permite identificar a una persona: nombre, cédula, teléfono, correo, dirección, ubicación, historial de compras o una IP asociada a una cuenta.

Esta skill decide qué datos se piden, para qué y cuánto tiempo se guardan. Cómo se protegen técnicamente (cifrado, contraseñas, consultas) está en `seguridad`; cómo se estructuran en la base de datos, en `base-de-datos`.

La referencia legal depende de la jurisdicción del proyecto. En República Dominicana es la Ley 172-13 sobre protección de datos personales; en otros países, la norma local equivalente. Confirmar el texto vigente antes de tomar decisiones legales; esta skill no sustituye una revisión profesional.

## Principios

- **Pedir solo lo necesario.** Cada campo tiene una finalidad escrita. Si nadie sabe para qué sirve, no se pide.
- **Decir para qué se usa antes de pedirlo.** La persona debe poder aceptarlo o no.
- **Guardar cifrado** en reposo y en tránsito (ver `seguridad`).
- **Conservar lo mínimo** y solo mientras la finalidad lo justifique.
- **Borrar de verdad** cuando termina la finalidad o lo pide la persona, también en las copias.

## Qué se pide y se guarda

- Mantener en el proyecto una tabla con cada campo personal, su finalidad y su plazo de conservación.
- Los datos sensibles (cédula, salud, datos financieros, ubicación exacta, datos de menores) se piden solo si son imprescindibles, y el código los marca como tales.
- Nunca guardar el número completo de una tarjeta ni contraseñas en claro. Los pagos se delegan a la pasarela.

## Pruebas, registros y copias

- Los datos de prueba son sintéticos (ver `base-de-datos`).
- Ningún dato personal aparece en registros, mensajes de error, capturas publicadas ni en el repositorio.
- Las copias de seguridad reciben el mismo cuidado, y el plazo de borrado aplica también a ellas.
- Las exportaciones contienen solo los campos necesarios, van solo a quien corresponde y, si son archivos, tienen fecha de caducidad.

## Derechos de la persona

- La persona puede consultar, corregir y pedir el borrado de sus datos. El proyecto debe ofrecer una forma de hacerlo, aunque sea un procedimiento manual documentado.
- Cada solicitud se registra con su fecha y su respuesta.

## Incidentes

- Una fuga o un acceso indebido se registra según el procedimiento de `despliegue` (registro de incidentes).
- Hay que identificar qué datos y de qué personas se vieron afectados, y avisar en los plazos que exija la ley vigente.

## Antes de dar algo por terminado

1. Cada campo personal tiene finalidad y plazo escritos.
2. Ningún dato personal aparece en código, registros, pruebas ni capturas.
3. Existe una forma documentada de atender una solicitud de consulta o de borrado.
4. Se aplica `revision-final`.
