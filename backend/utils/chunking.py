def chunk_code(code: str) -> list[str]:
    lines = code.splitlines()
    if not lines:
        return []

    max_chars = 1200
    chunks: list[str] = []
    current_chunk: list[str] = []
    current_length = 0

    for line in lines:
        line_length = len(line) + 1
        if current_chunk and current_length + line_length > max_chars:
            chunks.append("\n".join(current_chunk).strip())
            current_chunk = [line]
            current_length = line_length
        else:
            current_chunk.append(line)
            current_length += line_length

    if current_chunk:
        chunks.append("\n".join(current_chunk).strip())

    return [chunk for chunk in chunks if chunk]
