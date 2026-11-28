# Saldare Mastra Server — Guía para agentes

Este repositorio (`saldare-mastra`) expone un servidor Mastra que procesa extractos bancarios PDF y devuelve los movimientos en JSON. Sigue una **arquitectura hexagonal (ports & adapters)** y los principios **SOLID**.

## Estructura de carpetas

```text
src/
├── domain/              # Entidades, value objects, errores de dominio y reglas puras
│   └── model/
├── application/         # Puertos (interfaces) y casos de uso
│   ├── ports/
│   └── use-cases/
├── infrastructure/      # Adapters concretos (fs, LlamaCloud, agentes de Mastra)
│   ├── file-storage/
│   ├── pdf/
│   ├── movement-extraction/
│   └── workflow/
└── mastra/              # Capa de interfaces de Mastra
    ├── agents/
    ├── routes/
    ├── workflows/
    ├── container.ts
    └── index.ts         # Composition root: ensambla adapters, casos de uso y Mastra
```

### Regla de dependencia

Las dependencias apuntan siempre hacia el centro:

- `domain/` no depende de ninguna otra capa.
- `application/` solo depende de `domain/`.
- `infrastructure/` depende de `application/` (implementa los ports).
- `mastra/` depende de `application/` e `infrastructure/`; es el único lugar que conoce el framework.

Nunca importes `mastra/`, `infrastructure/` o librerías externas desde `domain/` o `application/`.

## Convenciones de nombres

| Tipo | Convención | Ejemplo |
|------|------------|---------|
| Interfaces de aplicación (ports) | `<Nombre>Port.ts` | `FileStoragePort.ts` |
| Implementaciones de infraestructura | `<Nombre>Adapter.ts` | `LocalFileStorageAdapter.ts` |
| Casos de uso | `<verbo>-<sustantivo>.use-case.ts` | `save-statement.use-case.ts` |
| Tests de unidad | Mismo nombre con `.test.ts` | `save-statement.use-case.test.ts` |
| Value objects | `<Nombre>.ts` en `domain/model/` | `bank.ts`, `file.ts` |

## Principios SOLID aplicados

- **S — Single Responsibility**: cada archivo tiene una sola razón de cambiar. Los routes solo adaptan HTTP; los use cases solo orquestan lógica de negocio; los adapters solo traducen a librerías externas.
- **O — Open/Closed**: agregar un nuevo banco solo requiere registrar un nuevo extractor en `BankAgentRegistry`; el workflow y los casos de uso no cambian.
- **L — Liskov Substitution**: todos los adapters implementan el mismo port y pueden intercambiarse en tests mediante mocks.
- **I — Interface Segregation**: los ports son pequeños y específicos (`FileStoragePort`, `PdfParserPort`, etc.).
- **D — Dependency Inversion**: los casos de uso dependen de abstracciones (ports), no de implementaciones concretas.

## Configuración y secretos

- **Nunca hardcodees secretos** en el código. Lee siempre desde variables de entorno.
- La única fuente de lectura de `process.env` es `src/config.ts`.
- Si necesitas una nueva variable, agrégala al schema de `src/config.ts` y a `.env.example`.

## Cómo agregar un caso de uso

1. Define el port en `src/application/ports/` si necesitas una dependencia externa.
2. Implementa el caso de uso en `src/application/use-cases/` inyectando los ports.
3. Agrega tests unitarios con mocks de los ports.
4. Crea o actualiza el adapter en `src/infrastructure/` si es necesario.
5. Registra todo en `src/mastra/index.ts` (composition root).
6. Expón el caso de uso a través de un route o step de workflow en `src/mastra/`.

## Cómo agregar un banco

1. Añade el banco al enum `Bank` en `src/domain/model/bank.ts`.
2. Crea un agente para ese banco usando `createBankAgent(bank, apiKey)`.
3. Registra el extractor en `BankAgentRegistry` dentro de `src/mastra/index.ts`.
4. No necesitas modificar el workflow ni los casos de uso.

## Testing

- **Dominio**: puramente unitario, sin mocks.
- **Aplicación**: unitario con mocks de los ports.
- **Infraestructura**: prueba los adapters con mocks de librerías externas o con recursos temporales.
- **Interfaces Mastra**: prueba que routes y workflows ensamblan correctamente los casos de uso.
- Ejecuta `npm test` y `npm run build` antes de considerar una tarea terminada.

## Comandos útiles

```bash
npm install
npm run dev      # servidor de desarrollo Mastra
npm run build    # build de producción
npm test         # tests unitarios
```

## Documentación de referencia

- Mastra: consulta la documentación actualizada en Context7 usando la librería `/mastra-ai/mastra`.
