from services.llm import call_llm


def code_explainer(context: str, language: str) -> str:
    prompt = f"""
You are the Code Explainer tool in an MCP-style pipeline.
Review the following {language} code context and explain what the code appears to do.
Focus on architecture, data flow, and major responsibilities.

Code context:
{context}
"""
    return call_llm(prompt.strip())


def bug_detector(context: str, language: str) -> str:
    prompt = f"""
You are the Bug Detector tool in an MCP-style pipeline.
Review the following {language} code context and identify likely bugs, edge cases, and failure modes.
Be concrete and prioritize real defects over stylistic notes.

Code context:
{context}
"""
    return call_llm(prompt.strip())


def improvement_suggester(context: str, language: str) -> str:
    prompt = f"""
You are the Improvement Suggester tool in an MCP-style pipeline.
Review the following {language} code context and suggest practical improvements in readability,
maintainability, performance, and developer experience.

Code context:
{context}
"""
    return call_llm(prompt.strip())


def fixed_code_generator(context: str, language: str) -> str:
    prompt = f"""
You are the Fix Generator tool in an MCP-style pipeline.
Review the following {language} code context and return an improved version of the code.
Preserve the original intent, fix likely bugs, and improve robustness.
Return only the final code without markdown fences or extra commentary.

Code context:
{context}
"""
    return call_llm(prompt.strip())


def run_pipeline(context: str, language: str = "General") -> dict[str, str]:
    explanation = code_explainer(context, language)
    bugs = bug_detector(context, language)
    improvements = improvement_suggester(context, language)
    fixed_code = fixed_code_generator(context, language)

    return {
        "explanation": explanation,
        "bugs": bugs,
        "improvements": improvements,
        "fixed_code": fixed_code,
    }
