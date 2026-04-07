# Uso con Claude Code

## Métodos de activación

### Opción 1: Skill command (recomendado)

```
/skill multi-agent-architect-workflow
```

Esto cargará automáticamente el flujo multi-agente con los roles configurados.

### Opción 2: Task de VS Code

1. Presiona `Cmd+Shift+P` (Mac) o `Ctrl+Shift+P` (Windows/Linux)
2. Escribe `Tasks: Run Task`
3. Selecciona `Claude Agent Flow: Start Architect Session`

Esto abrirá una nueva sesión de Claude Code con el bootstrap cargado.

### Opción 3: Manual

Carga el archivo de bootstrap manualmente en el chat:

```
@.claude-workflow/agents/bootstrap.md

[tu pregunta o tarea]
```

## Delegación de agentes

### Como Arquitecto delegando a Frontend

Usa el Agent tool de Claude Code:

```typescript
// El Arquitecto crea el handoff
const handoff = `
Tarea: Implementar componente de notificaciones

Objetivo: Crear NotificationPanel que muestre alertas en tiempo real

Archivos a inspeccionar:
- src/components/Dashboard.tsx
- src/hooks/useNotifications.ts

Restricciones:
- Usar hooks existentes
- No tocar el layout principal
- Mantener tipos TypeScript estrictos

Criterios de aceptación:
- Panel visible en dashboard
- Conectado a WebSocket
- Tests unitarios incluidos
`;

// Delega a Frontend (Sonnet)
Agent({
  subagent_type: "general-purpose",
  model: "sonnet",
  prompt: handoff + "\n\nImplementa como Frontend specialist.",
  description: "Frontend implementing notification panel"
});
```

### Como Arquitecto delegando a QA

```typescript
// El Arquitecto crea el handoff de QA
const qaHandoff = `
Resumen del cambio:
- Nuevo NotificationPanel component
- WebSocket connection para real-time updates

Qué validar:
- Build sin errores
- Tests unitarios pasan
- No hay regresiones en Dashboard existente

Comandos a ejecutar:
- npm run build
- npm run test -- NotificationPanel
- npm run test -- Dashboard

Criterios de aceptación:
- Panel renderiza correctamente
- WebSocket se conecta sin errores
- Cobertura de tests > 80%
`;

// Delega a QA (Sonnet)
Agent({
  subagent_type: "general-purpose",
  model: "sonnet",
  prompt: qaHandoff + "\n\nValida como QA specialist.",
  description: "QA validating notification panel"
});
```

## Flujo completo ejemplo

```typescript
// 1. Usuario hace pregunta
"Añade un panel de notificaciones real-time al dashboard"

// 2. Arquitecto (Opus) analiza
// - Evalúa arquitectura actual
// - Define approach (WebSocket vs polling)
// - Crea criterios de aceptación

// 3. Arquitecto delega a Frontend (Sonnet)
Agent({
  model: "sonnet",
  prompt: /* handoff con especificaciones */,
  description: "Implementing notification panel"
})

// 4. Frontend (Sonnet) implementa
// - Crea componente
// - Añade tests
// - Reporta cambios

// 5. Arquitecto delega a QA (Sonnet)
Agent({
  model: "sonnet",
  prompt: /* handoff de validación */,
  description: "Validating implementation"
})

// 6. QA (Sonnet) valida
// - Ejecuta build
// - Corre tests
// - Reporta findings

// 7. Arquitecto (Opus) consolida y responde al usuario
// - Resume resultado
// - Indica validación realizada
// - Menciona riesgos residuales
```

## Optimización de tokens

Claude Code permite especificar el modelo por agente:

| Agente | Modelo | Cuándo | Tokens aprox |
|--------|--------|--------|--------------|
| Arquitecto | `opus` | Análisis inicial, decisiones, respuesta final | 2-4K in, 1-2K out |
| Frontend | `sonnet` | Implementación de código | 4-8K in, 2-4K out |
| QA | `sonnet` | Validación y tests | 2-4K in, 1-2K out |

**Ahorro:** ~40-60% vs usar Opus para todo.

## Fast Mode

Puedes usar Fast Mode (`/fast`) para el Frontend y QA:

```typescript
// Frontend con Fast Mode
Agent({
  model: "sonnet",
  prompt: handoff,
  description: "Fast implementation"
})
// Fast mode está habilitado globalmente, así que Sonnet será más rápido
```

**Nota:** Fast Mode usa el mismo modelo (Opus 4.6) pero con salida más rápida. Para optimización real de costos, usa `model: "sonnet"` en las delegaciones.

## Tips

1. **No delegues tareas triviales** - Si algo toma < 10 líneas, hazlo como Arquitecto
2. **Handoffs claros** - Mientras más específico el handoff, mejor el resultado
3. **Criterios verificables** - QA necesita saber exactamente qué validar
4. **Iteración rápida** - Si QA encuentra problemas, Frontend puede corregir sin volver a Opus

## Troubleshooting

**Problema:** El skill no se encuentra

```bash
# Verifica que el directorio esté en el proyecto
ls -la claude-skills/multi-agent-architect-workflow/

# Re-indexa skills en Claude Code
# Cmd+Shift+P → "Claude: Reload Skills"
```

**Problema:** Los agentes no usan el modelo correcto

El modelo se especifica en el `Agent()` tool call. Verifica el parámetro `model`:
- `"opus"` para Opus 4.6
- `"sonnet"` para Sonnet 4.6
- `"haiku"` para Haiku (si necesitas ultra-fast)
