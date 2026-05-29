"use client";

import { useMemo, useState } from "react";

const sample = `{
  "name": "YourName Lab",
  "type": "personal-lab",
  "features": [
    "articles",
    "tools",
    "projects"
  ],
  "active": true,
  "version": "1.0.0"
}`;

export function JsonFormatter() {
  const [input, setInput] = useState(sample);
  const [output, setOutput] = useState(sample);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);

  const lineCount = useMemo(() => input.split("\n").length, [input]);

  function parse() {
    return JSON.parse(input) as unknown;
  }

  function format() {
    try {
      setOutput(JSON.stringify(parse(), null, 2));
      setError("");
      setCopied(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : "JSON 解析失败");
    }
  }

  function minify() {
    try {
      setOutput(JSON.stringify(parse()));
      setError("");
      setCopied(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : "JSON 解析失败");
    }
  }

  function clear() {
    setInput("");
    setOutput("");
    setError("");
    setCopied(false);
  }

  async function copy() {
    if (!output) return;
    await navigator.clipboard.writeText(output);
    setCopied(true);
  }

  return (
    <section className="tool-panel">
      <div className="tool-panel-header">
        <div className="tool-title">
          <span className="tool-title-mark" aria-hidden="true">
            {"{}"}
          </span>
          <div>
            <h1>JSON 格式化</h1>
            <p>美化、压缩 JSON，支持校验与复制。</p>
          </div>
        </div>
        <div className="tool-actions compact">
          <button className="button subtle" type="button" onClick={() => setInput(sample)}>
            示例
          </button>
          <button className="button subtle" type="button" onClick={clear}>
            清空
          </button>
        </div>
      </div>

      <div className="editor-grid">
        <div className="field editor-field">
          <label htmlFor="json-input">
            输入 JSON <span>{lineCount} 行</span>
          </label>
          <textarea id="json-input" value={input} onChange={(event) => setInput(event.target.value)} spellCheck={false} />
        </div>

        <div className="field editor-field">
          <label htmlFor="json-output">
            结果 <span>{output ? "ready" : "empty"}</span>
          </label>
          <textarea id="json-output" value={output} readOnly placeholder="处理后的 JSON 会显示在这里" spellCheck={false} />
        </div>
      </div>

      <div className="tool-actions">
        <button className="button primary" type="button" onClick={format}>
          格式化
        </button>
        <button className="button" type="button" onClick={minify}>
          压缩
        </button>
        <button className="button" type="button" onClick={copy} disabled={!output}>
          复制结果
        </button>
      </div>

      {error ? (
        <div className="status-message error">JSON 解析失败：{error}</div>
      ) : (
        <div className="status-message">{copied ? "结果已复制。" : "校验通过，JSON 格式正确。"}</div>
      )}
    </section>
  );
}
