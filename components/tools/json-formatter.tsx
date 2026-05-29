"use client";

import { useState } from "react";

const sample = `{"site":"YourName Lab","sections":["articles","tools","projects"],"localTools":true}`;

export function JsonFormatter() {
  const [input, setInput] = useState(sample);
  const [output, setOutput] = useState("");
  const [error, setError] = useState("");

  function parse() {
    return JSON.parse(input) as unknown;
  }

  function format() {
    try {
      setOutput(JSON.stringify(parse(), null, 2));
      setError("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "JSON 解析失败");
    }
  }

  function minify() {
    try {
      setOutput(JSON.stringify(parse()));
      setError("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "JSON 解析失败");
    }
  }

  async function copy() {
    if (!output) return;
    await navigator.clipboard.writeText(output);
  }

  return (
    <section className="tool-panel">
      <div className="field">
        <label htmlFor="json-input">输入 JSON</label>
        <textarea id="json-input" value={input} onChange={(event) => setInput(event.target.value)} />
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

      {error ? <p className="error">{error}</p> : null}

      <div className="field">
        <label htmlFor="json-output">结果</label>
        <textarea id="json-output" value={output} readOnly placeholder="处理后的 JSON 会显示在这里" />
      </div>
    </section>
  );
}
