# Agents must work inside containers

Factory's agents must execute inside Docker containers, not as host processes. This includes batch analysis, implementation and review; other agent paths must use the same boundary or explicitly refuse execution. The agent process itself—not merely its tools, working directory or instructions—must have a container-constrained filesystem view, because project content and agent behavior must not gain ambient access to the operator's host filesystem.

Private host homes and Factory-mediated tools were considered but rejected: they constrain intended behavior without providing the required process-level filesystem boundary. Sandcastle's in-container agent execution is useful precedent; replacing Sandcastle must preserve this architectural property.

## Consequences

- The host coordinates execution and retains admission, verification and publication authority; it does not run project agents outside containers as a fallback.
- Agent containers must not receive the host Docker socket, host Git common directory, or unrestricted host filesystem mounts. Candidate input, outputs and any other exposed resources require explicit, bounded interfaces.
- Authoritative candidate tests run separately from the implementer so implementation write authority cannot alter the candidate being verified. Agent containers and test containers need not have identical lifetimes, networking or credentials.
- Agent sessions use native in-container tools and may access the internet for model calls, research and dependency downloads. Authoritative tests are offline. Minimal provider credentials are supplied directly, with the explicitly accepted risk that container processes may read and exfiltrate them; no tracker credentials or host auth-store mounts are permitted.
- A bounded role container persists across its tool calls. Implementation processes must stop before validated candidate extraction; reviewers receive independent read-only candidate inputs. Cleanup uncertainty retains ownership/capacity; loss of control requires reconciliation and an explicit fresh attempt rather than automatic resume.
- Containerization does not establish protection against hostile images and kernel exploits. Project images must be operator-trusted.

The agent-placement decision is accepted. The detailed execution contract and implementation plan remain under design; this ADR does not authorize deployment or host changes.
