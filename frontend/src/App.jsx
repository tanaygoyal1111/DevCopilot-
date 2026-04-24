import { useState } from "react";
import { analyzeCode } from "./api";
import CodeInput from "./components/CodeInput";
import OutputPanel from "./components/OutputPanel";
import { Prism as SyntaxHighlighter } from "react-syntax-highlighter";
import { oneDark } from "react-syntax-highlighter/dist/esm/styles/prism";

const starterCode = `def divide(a, b):
    result = a / b
    return round(result, 2)

print(divide(10, 0))`;

const emptyResults = {
  explanation: "",
  bugs: "",
  improvements: "",
  fixed_code: "",
};

const languageMap = {
  General: "text",
  Python: "python",
  JavaScript: "javascript",
  TypeScript: "typescript",
  Java: "java",
  "C++": "cpp",
  C: "c",
  Go: "go",
  Rust: "rust",
  PHP: "php",
  Ruby: "ruby",
  Swift: "swift",
  Kotlin: "kotlin",
};

const extensionLanguageMap = {
  py: "Python",
  js: "JavaScript",
  jsx: "JavaScript",
  ts: "TypeScript",
  tsx: "TypeScript",
  java: "Java",
  cpp: "C++",
  cc: "C++",
  c: "C",
  go: "Go",
  rs: "Rust",
  php: "PHP",
  rb: "Ruby",
  swift: "Swift",
  kt: "Kotlin",
};

export default function App() {
  const [code, setCode] = useState(starterCode);
  const [results, setResults] = useState(emptyResults);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [copiedSection, setCopiedSection] = useState("");
  const [language, setLanguage] = useState("Python");
  const [isListening, setIsListening] = useState(false);
  const [uploadedFiles, setUploadedFiles] = useState([]);

  const detectLanguageFromCode = (inputCode, fileNames = []) => {
    const firstFile = fileNames[0];
    if (firstFile?.includes(".")) {
      const extension = firstFile.split(".").pop().toLowerCase();
      if (extensionLanguageMap[extension]) {
        return extensionLanguageMap[extension];
      }
    }

    const heuristics = [
      { language: "Python", test: /def\s+\w+\(|import\s+\w+|print\(/ },
      { language: "JavaScript", test: /function\s+\w+|const\s+\w+|console\.log|=>/ },
      { language: "TypeScript", test: /interface\s+\w+|type\s+\w+\s*=|:\s*(string|number|boolean)/ },
      { language: "Java", test: /public\s+class|public\s+static\s+void\s+main|System\.out\.println/ },
      { language: "C++", test: /#include\s*<iostream>|std::|using namespace std/ },
      { language: "Go", test: /package\s+main|func\s+\w+\(|fmt\.Print/ },
      { language: "Rust", test: /fn\s+main\(\)|let\s+mut|println!/ },
    ];

    for (const { language: detectedLanguage, test } of heuristics) {
      if (test.test(inputCode)) {
        return detectedLanguage;
      }
    }

    return "General";
  };

  const handleAnalyze = async () => {
    if (!code.trim()) {
      setError("Please enter some code before running analysis.");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const data = await analyzeCode(code, language);
      setResults(data);
    } catch (requestError) {
      const message =
        requestError.response?.data?.detail ||
        requestError.message ||
        "Unable to analyze the provided code.";
      setError(message);
      setResults(emptyResults);
    } finally {
      setLoading(false);
    }
  };

  const handleFilesSelected = async (event) => {
    const files = Array.from(event.target.files || []);
    if (!files.length) {
      return;
    }

    const contents = await Promise.all(
      files.map(async (file) => {
        const text = await file.text();
        return `// File: ${file.name}\n${text}`;
      })
    );

    const mergedCode = contents.join("\n\n");
    const fileNames = files.map((file) => file.name);
    setUploadedFiles(fileNames);
    setCode(mergedCode);
    setLanguage(detectLanguageFromCode(mergedCode, fileNames));
    setError("");
  };

  const speechSupported =
    typeof window !== "undefined" &&
    ("SpeechRecognition" in window || "webkitSpeechRecognition" in window);

  const handleToggleListening = () => {
    if (!speechSupported) {
      setError("Microphone input is not supported in this browser.");
      return;
    }

    const SpeechRecognition =
      window.SpeechRecognition || window.webkitSpeechRecognition;

    if (isListening) {
      if (window.__devCopilotRecognition) {
        window.__devCopilotRecognition.stop();
      }
      setIsListening(false);
      return;
    }

    const recognition = new SpeechRecognition();
    window.__devCopilotRecognition = recognition;
    recognition.lang = "en-US";
    recognition.interimResults = true;
    recognition.continuous = false;

    recognition.onstart = () => {
      setError("");
      setIsListening(true);
    };

    recognition.onresult = (event) => {
      const transcript = Array.from(event.results)
        .map((result) => result[0]?.transcript || "")
        .join(" ")
        .trim();

      if (transcript) {
        setCode((currentCode) =>
          currentCode.trim() ? `${currentCode}\n${transcript}` : transcript
        );
      }
    };

    recognition.onerror = () => {
      setError("Microphone capture failed. Check browser microphone permissions and try again.");
      setIsListening(false);
    };

    recognition.onend = () => {
      setIsListening(false);
    };

    recognition.start();
  };

  const handleCopy = async (title, content) => {
    if (!content) {
      return;
    }

    try {
      await navigator.clipboard.writeText(content);
      setCopiedSection(title);
      window.setTimeout(() => setCopiedSection(""), 1500);
    } catch {
      setError("Unable to copy to clipboard in this browser session.");
    }
  };

  const handleDownload = () => {
    const report = [
      "# DevCopilot Analysis Report",
      "",
      `Language: ${language}`,
      "",
      "## Explanation",
      results.explanation || "No explanation available.",
      "",
      "## Bugs",
      results.bugs || "No bugs available.",
      "",
      "## Improvements",
      results.improvements || "No improvements available.",
      "",
      "## Fixed Code",
      "```",
      results.fixed_code || "",
      "```",
    ].join("\n");

    const blob = new Blob([report], { type: "text/markdown;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "devcopilot-report.md";
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <>
      <style>{`
        :root {
          color-scheme: dark;
          --bg: #07111f;
          --bg-accent: #0f1c31;
          --panel: rgba(8, 15, 29, 0.82);
          --panel-strong: rgba(15, 28, 49, 0.94);
          --border: rgba(113, 145, 191, 0.2);
          --text: #eef4ff;
          --muted: #98a8c7;
          --accent: #5eead4;
          --accent-strong: #22d3ee;
          --danger: #fca5a5;
          --shadow: 0 24px 80px rgba(0, 0, 0, 0.35);
        }

        * {
          box-sizing: border-box;
        }

        body {
          margin: 0;
          min-width: 320px;
          min-height: 100vh;
          font-family: "Space Grotesk", sans-serif;
          background:
            radial-gradient(circle at top left, rgba(34, 211, 238, 0.16), transparent 30%),
            radial-gradient(circle at bottom right, rgba(94, 234, 212, 0.12), transparent 25%),
            linear-gradient(135deg, var(--bg) 0%, var(--bg-accent) 100%);
          color: var(--text);
        }

        #root {
          min-height: 100vh;
        }

        .app-shell {
          width: min(1400px, calc(100% - 32px));
          margin: 0 auto;
          padding: 32px 0 40px;
        }

        .hero {
          display: flex;
          justify-content: space-between;
          gap: 24px;
          align-items: end;
          margin-bottom: 24px;
        }

        .hero h1 {
          margin: 0;
          font-size: clamp(2.2rem, 5vw, 4.5rem);
          line-height: 0.95;
          letter-spacing: -0.04em;
        }

        .hero p {
          max-width: 560px;
          margin: 12px 0 0;
          color: var(--muted);
          font-size: 1.02rem;
        }

        .badge {
          padding: 10px 14px;
          border: 1px solid var(--border);
          border-radius: 999px;
          background: rgba(255, 255, 255, 0.03);
          color: var(--accent);
          font-size: 0.9rem;
          white-space: nowrap;
        }

        .workspace {
          display: grid;
          grid-template-columns: 1.1fr 0.9fr;
          gap: 20px;
        }

        .left-column {
          display: grid;
          gap: 20px;
        }

        .panel {
          border: 1px solid var(--border);
          border-radius: 24px;
          background: var(--panel);
          box-shadow: var(--shadow);
          backdrop-filter: blur(16px);
          overflow: hidden;
        }

        .panel-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 16px;
          padding: 24px 24px 0;
        }

        .eyebrow {
          margin: 0 0 8px;
          color: var(--accent);
          text-transform: uppercase;
          letter-spacing: 0.16em;
          font-size: 0.74rem;
        }

        .panel-header h2,
        .result-card h3 {
          margin: 0;
        }

        .code-textarea {
          width: calc(100% - 48px);
          margin: 24px;
          min-height: 560px;
          resize: vertical;
          border: 1px solid rgba(148, 163, 184, 0.2);
          border-radius: 18px;
          background: rgba(2, 6, 23, 0.7);
          color: var(--text);
          padding: 18px;
          font-family: "IBM Plex Mono", monospace;
          font-size: 0.95rem;
          line-height: 1.6;
          outline: none;
        }

        .input-toolbar {
          display: flex;
          justify-content: space-between;
          gap: 16px;
          padding: 18px 24px 0;
          align-items: center;
          flex-wrap: wrap;
        }

        .toolbar-field {
          display: inline-flex;
          align-items: center;
          gap: 12px;
          color: var(--muted);
        }

        .toolbar-field span {
          font-size: 0.92rem;
        }

        .language-select {
          border: 1px solid rgba(148, 163, 184, 0.2);
          border-radius: 12px;
          background: rgba(2, 6, 23, 0.75);
          color: var(--text);
          padding: 10px 12px;
          font-family: inherit;
        }

        .mic-button {
          border: 1px solid rgba(148, 163, 184, 0.2);
          border-radius: 999px;
          padding: 10px 14px;
          background: rgba(255, 255, 255, 0.04);
          color: var(--text);
          font-family: inherit;
          cursor: pointer;
          transition: transform 0.18s ease, border-color 0.18s ease, background 0.18s ease;
        }

        .toolbar-group {
          display: flex;
          align-items: center;
          gap: 12px;
          flex-wrap: wrap;
        }

        .upload-button {
          position: relative;
          overflow: hidden;
          border: 1px solid rgba(148, 163, 184, 0.2);
          border-radius: 999px;
          padding: 10px 14px;
          background: rgba(255, 255, 255, 0.04);
          color: var(--text);
          cursor: pointer;
        }

        .upload-button input {
          position: absolute;
          inset: 0;
          opacity: 0;
          cursor: pointer;
        }

        .status-row {
          display: flex;
          gap: 12px;
          padding: 16px 24px 0;
          flex-wrap: wrap;
        }

        .status-pill,
        .file-chip {
          display: inline-flex;
          align-items: center;
          padding: 8px 12px;
          border-radius: 999px;
          background: rgba(255, 255, 255, 0.05);
          border: 1px solid rgba(148, 163, 184, 0.16);
          color: var(--muted);
          font-size: 0.85rem;
        }

        .uploaded-files {
          display: flex;
          flex-wrap: wrap;
          gap: 10px;
          padding: 14px 24px 0;
        }

        .mic-button:hover:not(:disabled) {
          transform: translateY(-1px);
          border-color: rgba(94, 234, 212, 0.5);
        }

        .mic-button.listening {
          background: rgba(94, 234, 212, 0.12);
          border-color: rgba(94, 234, 212, 0.55);
        }

        .mic-button:disabled {
          opacity: 0.45;
          cursor: not-allowed;
        }

        .code-textarea:focus {
          border-color: rgba(94, 234, 212, 0.6);
          box-shadow: 0 0 0 4px rgba(94, 234, 212, 0.1);
        }

        .analyze-button {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          border: none;
          border-radius: 14px;
          padding: 14px 20px;
          background: linear-gradient(135deg, var(--accent), var(--accent-strong));
          color: #03111d;
          font-weight: 700;
          font-family: inherit;
          cursor: pointer;
          transition: transform 0.18s ease, filter 0.18s ease;
        }

        .analyze-button:hover:not(:disabled) {
          transform: translateY(-1px);
          filter: brightness(1.05);
        }

        .analyze-button:disabled {
          cursor: progress;
          opacity: 0.75;
        }

        .button-content {
          display: inline-flex;
          align-items: center;
          gap: 10px;
        }

        .button-spinner {
          width: 16px;
          height: 16px;
          border-radius: 999px;
          border: 2px solid rgba(3, 17, 29, 0.25);
          border-top-color: #03111d;
          animation: spin 0.85s linear infinite;
        }

        .output-panel {
          background: var(--panel-strong);
        }

        .results-grid {
          padding: 24px;
          display: grid;
          gap: 16px;
        }

        .result-card {
          min-height: 160px;
          padding: 20px;
          border-radius: 20px;
          background: rgba(4, 10, 20, 0.86);
          border: 1px solid rgba(148, 163, 184, 0.12);
        }

        .result-card-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 12px;
        }

        .copy-button {
          border: 1px solid rgba(148, 163, 184, 0.2);
          border-radius: 999px;
          padding: 8px 12px;
          background: rgba(255, 255, 255, 0.04);
          color: var(--text);
          font-family: inherit;
          font-size: 0.84rem;
          cursor: pointer;
          transition: border-color 0.18s ease, transform 0.18s ease;
        }

        .download-button {
          border: 1px solid rgba(148, 163, 184, 0.2);
          border-radius: 999px;
          padding: 10px 14px;
          background: rgba(255, 255, 255, 0.04);
          color: var(--text);
          font-family: inherit;
          cursor: pointer;
        }

        .code-preview {
          margin-top: 12px;
          overflow: hidden;
          border-radius: 14px;
        }

        .copy-button:hover:not(:disabled) {
          border-color: rgba(94, 234, 212, 0.5);
          transform: translateY(-1px);
        }

        .copy-button:disabled {
          opacity: 0.45;
          cursor: not-allowed;
        }

        .result-card p {
          margin: 12px 0 0;
          color: var(--muted);
          white-space: pre-wrap;
          line-height: 1.7;
        }

        .error-banner {
          margin: 0 24px;
          padding: 14px 16px;
          border: 1px solid rgba(252, 165, 165, 0.35);
          background: rgba(127, 29, 29, 0.2);
          color: var(--danger);
          border-radius: 16px;
        }

        .input-preview {
          margin: 0 24px 24px;
          border-radius: 18px;
          overflow: hidden;
          border: 1px solid rgba(148, 163, 184, 0.12);
        }

        @keyframes spin {
          from {
            transform: rotate(0deg);
          }
          to {
            transform: rotate(360deg);
          }
        }

        @media (max-width: 980px) {
          .hero,
          .workspace {
            grid-template-columns: 1fr;
            display: grid;
          }

          .badge {
            justify-self: start;
          }

          .code-textarea {
            min-height: 360px;
          }
        }
      `}</style>

      <main className="app-shell">
        <section className="hero">
          <div>
            <span className="eyebrow">AI Code Debugging Assistant</span>
            <h1>DevCopilot</h1>
            <p>
              Analyze pasted code with a retrieval layer plus an MCP-style tool chain
              that explains behavior, surfaces bugs, and suggests improvements.
            </p>
          </div>
          <div className="badge">FastAPI + FAISS + OpenAI + React</div>
        </section>

        <section className="workspace">
          <div className="left-column">
            <CodeInput
              value={code}
              onChange={setCode}
              onAnalyze={handleAnalyze}
              loading={loading}
              language={language}
              onLanguageChange={setLanguage}
              isListening={isListening}
              onToggleListening={handleToggleListening}
              speechSupported={speechSupported}
              onFilesSelected={handleFilesSelected}
              uploadedFiles={uploadedFiles}
              detectedLanguage={detectLanguageFromCode(code, uploadedFiles)}
            />
            <div className="input-preview">
              <SyntaxHighlighter
                language={languageMap[language] || "text"}
                style={oneDark}
                customStyle={{ margin: 0, minHeight: "220px", background: "#020617" }}
              >
                {code || "// Pasted or uploaded code will appear here."}
              </SyntaxHighlighter>
            </div>
          </div>
          <OutputPanel
            results={results}
            error={error}
            onCopy={handleCopy}
            copiedSection={copiedSection}
            onDownload={handleDownload}
            codeLanguage={languageMap[language] || "text"}
          />
        </section>
      </main>
    </>
  );
}
