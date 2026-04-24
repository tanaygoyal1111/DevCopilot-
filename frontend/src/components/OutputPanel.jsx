import { Prism as SyntaxHighlighter } from "react-syntax-highlighter";
import { oneDark } from "react-syntax-highlighter/dist/esm/styles/prism";

function ResultCard({ title, content, onCopy, copied, codeLanguage = "text", isCode = false }) {
  return (
    <article className="result-card">
      <div className="result-card-header">
        <h3>{title}</h3>
        <button className="copy-button" onClick={() => onCopy(title, content)} disabled={!content}>
          {copied ? "Copied" : "Copy"}
        </button>
      </div>
      {isCode ? (
        <div className="code-preview">
          <SyntaxHighlighter language={codeLanguage} style={oneDark} customStyle={{ margin: 0, borderRadius: "14px", background: "#020617" }}>
            {content || "// Generated fixed code will appear here."}
          </SyntaxHighlighter>
        </div>
      ) : (
        <p>{content || "Results will appear here after analysis."}</p>
      )}
    </article>
  );
}

export default function OutputPanel({
  results,
  error,
  onCopy,
  copiedSection,
  onDownload,
  codeLanguage,
}) {
  return (
    <section className="panel output-panel">
      <div className="panel-header">
        <div>
          <p className="eyebrow">Output</p>
          <h2>AI review</h2>
        </div>
        <button className="download-button" onClick={onDownload}>
          Download Report
        </button>
      </div>

      {error ? <div className="error-banner">{error}</div> : null}

      <div className="results-grid">
        <ResultCard
          title="Explanation"
          content={results.explanation}
          onCopy={onCopy}
          copied={copiedSection === "Explanation"}
        />
        <ResultCard
          title="Bugs"
          content={results.bugs}
          onCopy={onCopy}
          copied={copiedSection === "Bugs"}
        />
        <ResultCard
          title="Improvements"
          content={results.improvements}
          onCopy={onCopy}
          copied={copiedSection === "Improvements"}
        />
        <ResultCard
          title="Fixed Code"
          content={results.fixed_code}
          onCopy={onCopy}
          copied={copiedSection === "Fixed Code"}
          codeLanguage={codeLanguage}
          isCode
        />
      </div>
    </section>
  );
}
