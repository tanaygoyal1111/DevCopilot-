export default function CodeInput({
  value,
  onChange,
  onAnalyze,
  loading,
  language,
  onLanguageChange,
  isListening,
  onToggleListening,
  speechSupported,
  onFilesSelected,
  uploadedFiles,
  detectedLanguage,
}) {
  return (
    <section className="panel input-panel">
      <div className="panel-header">
        <div>
          <p className="eyebrow">Input</p>
          <h2>Paste your code</h2>
        </div>
        <button className="analyze-button" onClick={onAnalyze} disabled={loading}>
          {loading ? (
            <span className="button-content">
              <span className="button-spinner" aria-hidden="true" />
              Analyzing...
            </span>
          ) : (
            "Analyze Code"
          )}
        </button>
      </div>

      <div className="input-toolbar">
        <label className="toolbar-field">
          <span>Language</span>
          <select className="language-select" value={language} onChange={(event) => onLanguageChange(event.target.value)}>
            <option value="General">General</option>
            <option value="Python">Python</option>
            <option value="JavaScript">JavaScript</option>
            <option value="TypeScript">TypeScript</option>
            <option value="Java">Java</option>
            <option value="C++">C++</option>
            <option value="C">C</option>
            <option value="Go">Go</option>
            <option value="Rust">Rust</option>
            <option value="PHP">PHP</option>
            <option value="Ruby">Ruby</option>
            <option value="Swift">Swift</option>
            <option value="Kotlin">Kotlin</option>
          </select>
        </label>

        <div className="toolbar-group">
          <label className="upload-button">
            Upload Files
            <input
              type="file"
              accept=".py,.js,.jsx,.ts,.tsx,.java,.cpp,.cc,.c,.go,.rs,.php,.rb,.swift,.kt,.json,.html,.css"
              multiple
              onChange={onFilesSelected}
            />
          </label>

          <button
            className={`mic-button ${isListening ? "listening" : ""}`}
            onClick={onToggleListening}
            disabled={!speechSupported}
            type="button"
          >
            {speechSupported ? (isListening ? "Stop Mic" : "Use Microphone") : "Mic Unsupported"}
          </button>
        </div>
      </div>

      <div className="status-row">
        <span className="status-pill">Detected: {detectedLanguage}</span>
        <span className="status-pill">Files: {uploadedFiles.length}</span>
      </div>

      {uploadedFiles.length ? (
        <div className="uploaded-files">
          {uploadedFiles.map((fileName) => (
            <span key={fileName} className="file-chip">
              {fileName}
            </span>
          ))}
        </div>
      ) : null}

      <textarea
        className="code-textarea"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder="Paste a function, component, stack trace, or full file here..."
        spellCheck="false"
      />
    </section>
  );
}
