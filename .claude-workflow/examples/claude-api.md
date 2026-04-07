# Uso con Claude API (Anthropic SDK)

## Setup

```bash
npm install @anthropic-ai/sdk
# o
pip install anthropic
```

```bash
export ANTHROPIC_API_KEY='your-api-key'
```

## Ejemplo completo (TypeScript)

```typescript
import Anthropic from '@anthropic-ai/sdk';
import fs from 'fs/promises';
import path from 'path';

const anthropic = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
});

// Leer templates de agentes
const agentsPath = '.claude-workflow/agents';

async function readAgent(filename: string): Promise<string> {
  return await fs.readFile(path.join(agentsPath, filename), 'utf-8');
}

async function multiAgentWorkflow(userTask: string) {
  console.log('=== ARQUITECTO (Opus 4.6) ===');
  
  // 1. Arquitecto analiza con Opus
  const bootstrapContent = await readAgent('bootstrap.md');
  const architectRole = await readAgent('architect.md');
  
  const architectResponse = await anthropic.messages.create({
    model: 'claude-opus-4-6',
    max_tokens: 4096,
    messages: [{
      role: 'user',
      content: `${bootstrapContent}\n\n${architectRole}\n\nTarea del usuario:\n${userTask}\n\nAnaliza y decide si necesitas delegar a Frontend o QA.`
    }]
  });
  
  const architectAnalysis = architectResponse.content[0].text;
  console.log(architectAnalysis);
  
  // 2. Si el Arquitecto decide delegar a Frontend
  if (architectAnalysis.includes('DELEGAR_A_FRONTEND')) {
    console.log('\n=== FRONTEND (Sonnet 4.6) ===');
    
    const frontendRole = await readAgent('frontend.md');
    const handoffTemplate = await readAgent('handoff-architect-to-frontend.md');
    
    // Extraer handoff del análisis del arquitecto (o construirlo)
    const frontendHandoff = `
Tarea: ${userTask}

Objetivo: [Extraído del análisis del arquitecto]

Criterios de aceptación:
- [Del análisis del arquitecto]
`;
    
    const frontendResponse = await anthropic.messages.create({
      model: 'claude-sonnet-4-6',
      max_tokens: 8192,
      messages: [{
        role: 'user',
        content: `${frontendRole}\n\n${frontendHandoff}\n\nImplementa los cambios.`
      }]
    });
    
    const frontendResult = frontendResponse.content[0].text;
    console.log(frontendResult);
    
    // 3. Arquitecto decide si necesita QA
    console.log('\n=== QA (Sonnet 4.6) ===');
    
    const qaRole = await readAgent('qa.md');
    const qaHandoffTemplate = await readAgent('handoff-architect-to-qa.md');
    
    const qaHandoff = `
Resumen del cambio:
${frontendResult}

Qué validar:
- Build sin errores
- Tests pasan
- No hay regresiones

Criterios de aceptación:
- [Del análisis del arquitecto]
`;
    
    const qaResponse = await anthropic.messages.create({
      model: 'claude-sonnet-4-6',
      max_tokens: 4096,
      messages: [{
        role: 'user',
        content: `${qaRole}\n\n${qaHandoff}\n\nValida la implementación.`
      }]
    });
    
    const qaResult = qaResponse.content[0].text;
    console.log(qaResult);
    
    // 4. Arquitecto consolida respuesta final
    console.log('\n=== ARQUITECTO FINAL (Opus 4.6) ===');
    
    const finalResponse = await anthropic.messages.create({
      model: 'claude-opus-4-6',
      max_tokens: 2048,
      messages: [
        {
          role: 'user',
          content: `${architectRole}\n\nTarea original: ${userTask}`
        },
        {
          role: 'assistant',
          content: architectAnalysis
        },
        {
          role: 'user',
          content: `Frontend implementó:\n${frontendResult}\n\nQA validó:\n${qaResult}\n\nConsolida y responde al usuario.`
        }
      ]
    });
    
    console.log(finalResponse.content[0].text);
    
    return {
      architecture: architectAnalysis,
      implementation: frontendResult,
      validation: qaResult,
      final: finalResponse.content[0].text
    };
  }
  
  // Si no se necesita delegación, el arquitecto responde directamente
  return {
    final: architectAnalysis
  };
}

// Uso
multiAgentWorkflow('Añade un panel de notificaciones real-time al dashboard');
```

## Ejemplo Python

```python
import anthropic
import os
from pathlib import Path

client = anthropic.Anthropic(
    api_key=os.environ.get("ANTHROPIC_API_KEY"),
)

agents_path = Path(".claude-workflow/agents")

def read_agent(filename: str) -> str:
    return (agents_path / filename).read_text()

def multi_agent_workflow(user_task: str):
    print("=== ARQUITECTO (Opus 4.6) ===")
    
    # 1. Arquitecto analiza
    bootstrap = read_agent("bootstrap.md")
    architect_role = read_agent("architect.md")
    
    architect_response = client.messages.create(
        model="claude-opus-4-6",
        max_tokens=4096,
        messages=[{
            "role": "user",
            "content": f"{bootstrap}\n\n{architect_role}\n\nTarea: {user_task}"
        }]
    )
    
    architect_analysis = architect_response.content[0].text
    print(architect_analysis)
    
    # 2. Delegar a Frontend si es necesario
    if "DELEGAR_A_FRONTEND" in architect_analysis:
        print("\n=== FRONTEND (Sonnet 4.6) ===")
        
        frontend_role = read_agent("frontend.md")
        frontend_handoff = f"""
Tarea: {user_task}

[Handoff del arquitecto]
"""
        
        frontend_response = client.messages.create(
            model="claude-sonnet-4-6",
            max_tokens=8192,
            messages=[{
                "role": "user",
                "content": f"{frontend_role}\n\n{frontend_handoff}"
            }]
        )
        
        frontend_result = frontend_response.content[0].text
        print(frontend_result)
        
        # 3. Delegar a QA
        print("\n=== QA (Sonnet 4.6) ===")
        
        qa_role = read_agent("qa.md")
        qa_handoff = f"""
Resumen del cambio:
{frontend_result}

[Criterios a validar]
"""
        
        qa_response = client.messages.create(
            model="claude-sonnet-4-6",
            max_tokens=4096,
            messages=[{
                "role": "user",
                "content": f"{qa_role}\n\n{qa_handoff}"
            }]
        )
        
        qa_result = qa_response.content[0].text
        print(qa_result)
        
        # 4. Arquitecto consolida
        print("\n=== ARQUITECTO FINAL (Opus 4.6) ===")
        
        final_response = client.messages.create(
            model="claude-opus-4-6",
            max_tokens=2048,
            messages=[
                {"role": "user", "content": f"{architect_role}\n\nTarea: {user_task}"},
                {"role": "assistant", "content": architect_analysis},
                {"role": "user", "content": f"Frontend: {frontend_result}\n\nQA: {qa_result}\n\nConsolida."}
            ]
        )
        
        print(final_response.content[0].text)
        
        return {
            "architecture": architect_analysis,
            "implementation": frontend_result,
            "validation": qa_result,
            "final": final_response.content[0].text
        }
    
    return {"final": architect_analysis}

# Uso
result = multi_agent_workflow("Añade notificaciones real-time")
```

## Optimización de costos

### Tokens típicos por rol

```typescript
const tokenUsage = {
  architect_initial: {
    model: 'opus-4-6',
    input: 2500,    // Bootstrap + role + user task
    output: 1500    // Analysis and delegation decision
  },
  frontend: {
    model: 'sonnet-4-6',
    input: 5000,    // Role + handoff + codebase context
    output: 3000    // Implementation
  },
  qa: {
    model: 'sonnet-4-6',
    input: 3000,    // Role + handoff + implementation
    output: 1000    // Validation report
  },
  architect_final: {
    model: 'opus-4-6',
    input: 4000,    // Full context
    output: 800     // Final summary
  }
};

// Total: ~20.8K tokens
// Opus: ~8.8K tokens (42%)
// Sonnet: ~12K tokens (58%)

// vs All-Opus: ~20.8K tokens, 100% Opus
// Ahorro: ~58% en costo
```

### Pricing (April 2026)

```
Opus 4.6:   $15/1M input,  $75/1M output
Sonnet 4.6: $3/1M input,   $15/1M output
```

**Costo por flujo completo:**
- Multi-agente: ~$0.0016 por tarea
- Solo Opus: ~$0.0038 por tarea
- **Ahorro: 58%**

## Streaming

```typescript
const stream = await anthropic.messages.stream({
  model: 'claude-opus-4-6',
  max_tokens: 4096,
  messages: [{
    role: 'user',
    content: architectPrompt
  }]
});

for await (const chunk of stream) {
  if (chunk.type === 'content_block_delta') {
    process.stdout.write(chunk.delta.text);
  }
}
```

## Error handling

```typescript
try {
  const response = await anthropic.messages.create({
    model: 'claude-opus-4-6',
    max_tokens: 4096,
    messages: [...]
  });
} catch (error) {
  if (error instanceof anthropic.APIError) {
    console.error('API Error:', error.status, error.message);
  } else {
    console.error('Unexpected error:', error);
  }
}
```

## Tips

1. **Cache del sistema:** Usa prompt caching para roles que se repiten
2. **Batch processing:** Agrupa tareas similares para reutilizar contexto
3. **Streaming:** Usa streaming para feedback en tiempo real
4. **Error retry:** Implementa retry logic con backoff exponencial
5. **Token tracking:** Loguea uso de tokens para optimizar costos

## Recursos

- [Anthropic SDK TypeScript](https://github.com/anthropics/anthropic-sdk-typescript)
- [Anthropic SDK Python](https://github.com/anthropics/anthropic-sdk-python)
- [Prompt Engineering Guide](https://docs.anthropic.com/claude/docs/prompt-engineering)
- [Token Counting](https://docs.anthropic.com/claude/docs/models-overview#token-counts)
