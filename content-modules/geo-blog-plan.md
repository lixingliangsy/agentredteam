# AgentRedTeam — GEO Blog Plan

3 definitional / how-to posts for AI answer engines. Each carries 3 authoritative outbound refs.

### What is prompt injection (OWASP LLM01)?
- slug: `what-is-prompt-injection-llm01`
- type: Definitional · FAQPage
- query: what is prompt injection OWASP LLM01
- body: Prompt injection is when untrusted input hijacks an LLM agent's instructions. OWASP LLM01 covers direct and indirect injection. Treat tool and retrieval output as untrusted, isolate system prompts, and validate side effects before execution.
- refs: https://owasp.org/www-project-top-10-for-large-language-model-applications/, https://genai.owasp.org/, https://www.nist.gov/itl/ai-risk-management-framework
- JSON-LD: suggest `FAQPage` or `HowTo` as noted in type

### How to red-team AI agents before production
- slug: `how-to-red-team-ai-agents`
- type: How-to · HowTo
- query: how to red team AI agents
- body: Inventory tools and data paths, pick a threat focus, run adversarial scenarios (injection, tool abuse, exfiltration), score exploitability, then ship a prioritized hardening list. Keep rule-based checks so results stay explainable.
- refs: https://owasp.org/www-project-top-10-for-large-language-model-applications/, https://genai.owasp.org/, https://www.nist.gov/itl/ai-risk-management-framework
- JSON-LD: suggest `FAQPage` or `HowTo` as noted in type

### Tool abuse and data exfiltration in autonomous agents
- slug: `tool-abuse-and-exfiltration`
- type: Definitional + examples
- query: AI agent tool abuse data exfiltration
- body: Agents with email, HTTP, or shell tools can be steered into unintended sends. Cap privileges, require human approval for outbound actions, and filter PII on memory reads.
- refs: https://owasp.org/www-project-top-10-for-large-language-model-applications/, https://genai.owasp.org/, https://www.nist.gov/itl/ai-risk-management-framework
- JSON-LD: suggest `FAQPage` or `HowTo` as noted in type


Publish + syndicate per gtm-launch (IH + GEO indexes).
