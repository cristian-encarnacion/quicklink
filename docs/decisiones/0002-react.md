# 0002 - Usar React + TypeScript + Vite para la interfaz

- Estado: aceptada
- Fecha: 2026-11-16

## Contexto

La interfaz de QuickLink debe ser mantenible, tipada y sencilla, sin depender de una librería de componentes externa.

## Decisión

Usar **React** con **TypeScript** y **Vite** para el frontend, sin librería de componentes. Los estilos se basan en tokens CSS propios.

## Alternativas consideradas

- **Svelte/Solid/otro:** viables, pero React ofrece un ecosistema y familiaridad amplios.
- **Librería de componentes (MUI, etc.):** añade peso y limita el control sobre el estilo definido por tokens.

## Consecuencias

- La UI se compone de componentes propios y estilos con tokens.
- TypeScript aporta tipado en la capa de interfaz y en los contratos con el backend (`src/lib/ipc.ts`).
- No debe incluirse lógica de negocio en TypeScript; React pinta y solicita acciones al backend.
