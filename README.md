# Claude Agent Orchestration Template

Plantilla optimizada para trabajar con un flujo multi-agente usando Claude, con diferentes modelos según el rol:

- **Arquitecto**: Claude Opus 4.6 (razonamiento profundo)
- **Frontend**: Claude Sonnet 4.6 (implementación rápida y eficiente)
- **QA**: Claude Sonnet 4.6 (validación precisa)

## Qué resuelve

Permite trabajar con un flujo estable, optimizado por tokens y repetible:

1. El Arquitecto (Opus) analiza y habla con el usuario
2. El Frontend (Sonnet) implementa eficientemente
3. QA (Sonnet) valida con precisión
4. El Arquitecto consolida y responde

Esto reduce improvisación, optimiza costos de API, mejora la calidad y hace el proceso exportable entre proyectos.

## Compatibilidad

- **Claude Code** (CLI, Desktop, Web, IDE extensions)
- **Claude API** (Anthropic SDK - Python, TypeScript)
- **Cursor** (con configuración manual)
- **Otros IDEs** con soporte de Claude

## Estructura

```
.claude-workflow/
├── agents/                   # Definiciones de roles
│   ├── bootstrap.md          # Punto de entrada
│   ├── architect.md          # Rol Arquitecto (Opus 4.6)
│   ├── frontend.md           # Rol Frontend (Sonnet 4.6)
│   ├── qa.md                 # Rol QA (Sonnet 4.6)
│   ├── handoff-architect-to-frontend.md
│   └── handoff-architect-to-qa.md
├── scripts/                  # Scripts de instalación
│   ├── install.sh            # Para macOS/Linux
│   └── install.mjs           # Para entornos Node.js
├── examples/                 # Ejemplos de uso
│   ├── claude-code.md        # Uso con Claude Code
│   └── claude-api.md         # Uso con API de Claude
└── tasks.json                # Tareas VS Code

claude-skills/
└── multi-agent-architect-workflow/
    └── SKILL.md              # Skill para Claude Code

.vscode/
└── tasks.json                # Launcher mínimo para VS Code
```

## Instalación rápida

### Opción 1: Usar este template como repo base

1. Clona este repo:
   ```bash
   git clone https://github.com/jonatanarrochakang/claude-agent-workflow.git
   cd claude-agent-workflow
   ```

2. Copia el template a tu proyecto:
   ```bash
   # Con Bash
   ./scripts/install.sh /ruta/a/tu/proyecto
   
   # O con Node.js
   node scripts/install.mjs /ruta/a/tu/proyecto
   ```

### Opción 2: Instalación directa en proyecto existente

```bash
# Desde cualquier proyecto
curl -fsSL https://raw.githubusercontent.com/jonatanarrochakang/claude-agent-workflow/main/.claude-workflow/scripts/install.sh | bash -s -- .
```

**Importante:** Si no quieres versionar esto en tu repo, añade `.claude-workflow/` a tu `.gitignore`.

## Uso

### Con Claude Code

1. Abre el proyecto en VS Code con Claude Code instalado
2. Ejecuta la tarea: `Cmd+Shift+P` → `Tasks: Run Task` → `Claude Agent Flow: Start Architect Session`
3. Esto iniciará una sesión de Claude Code con el bootstrap del Arquitecto

**Alternativa manual:**
- Usa `/skill multi-agent-architect-workflow` en el chat de Claude Code
- O carga `.claude-workflow/agents/bootstrap.md` manualmente

### Con Claude API (SDK)

```typescript
import Anthropic from '@anthropic-ai/sdk';

const anthropic = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
});

// Arquitecto con Opus
const architectResponse = await anthropic.messages.create({
  model: 'claude-opus-4-6',
  max_tokens: 4096,
  messages: [{
    role: 'user',
    content: await fs.readFile('.claude-workflow/agents/bootstrap.md', 'utf-8')
  }]
});

// Frontend con Sonnet
const frontendResponse = await anthropic.messages.create({
  model: 'claude-sonnet-4-6',
  max_tokens: 8192,
  messages: [/* handoff from architect */]
});
```

Ver `.claude-workflow/examples/claude-api.md` para ejemplos completos.

## Flujo recomendado

1. **Siempre empieza desde el Arquitecto (Opus)**
   - Análisis profundo y definición de alcance
   - Criterios de aceptación claros
   
2. **El Arquitecto delega a Frontend (Sonnet)**
   - Implementación rápida y eficiente
   - Menor costo de tokens para código
   
3. **El Arquitecto manda verificación a QA (Sonnet)**
   - Validación precisa sin overhead de Opus
   
4. **Si QA detecta problemas, vuelve a Frontend (Sonnet)**
   - Iteración rápida y económica
   
5. **El Arquitecto (Opus) consolida y responde al usuario**
   - Respuesta final bien razonada

## Optimización de tokens y costos

| Rol | Modelo | Cuándo usar | Input/Output tokens |
|-----|--------|-------------|---------------------|
| **Arquitecto** | Opus 4.6 | Análisis inicial, decisiones arquitectónicas, respuesta final | ~2-4K / ~1-2K |
| **Frontend** | Sonnet 4.6 | Implementación de código, refactors | ~4-8K / ~2-4K |
| **QA** | Sonnet 4.6 | Tests, validación, regression checks | ~2-4K / ~1-2K |

**Ahorro estimado:** 40-60% vs usar Opus para todo el flujo.

## Configuración de modelos

### Claude Code
Claude Code permite especificar el modelo por sesión. La tarea de VS Code incluida usa:
```json
{
  "model": "claude-opus-4-6",
  "skill": "multi-agent-architect-workflow"
}
```

### Claude API
Configura el modelo en cada llamada:
```python
# Python
import anthropic

client = anthropic.Anthropic()

# Arquitecto
arch_response = client.messages.create(
    model="claude-opus-4-6",
    messages=[...]
)

# Frontend
frontend_response = client.messages.create(
    model="claude-sonnet-4-6",
    messages=[...]
)
```

## Recomendaciones de mantenimiento

- Mantener aquí una única fuente de verdad para roles, bootstrap y handoffs
- Crear adaptadores específicos por herramienta cuando haga falta
- Actualizar los ejemplos cuando Claude lance nuevos modelos
- Sincronizar el skill de Claude Code con los agentes base

## Diferencias con el template original

Este template está optimizado para Claude:

- ✅ Modelos Claude (Opus/Sonnet) en vez de GPT
- ✅ Scripts para macOS/Linux (Bash + Node.js) en vez de PowerShell
- ✅ Skill para Claude Code en vez de Codex
- ✅ Ejemplos de uso con Claude API (Anthropic SDK)
- ✅ Optimización de tokens y costos documentada
- ✅ Compatible con Fast Mode de Claude Code

## Contribuir

PRs bienvenidos para:
- Mejoras en los prompts de roles
- Ejemplos adicionales de uso
- Adaptadores para otras herramientas
- Optimizaciones de flujo

## Licencia

MIT - Ver LICENSE

---

**Creado para optimizar flujos multi-agente con Claude**
