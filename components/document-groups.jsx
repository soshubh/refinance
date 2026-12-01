"use client";
import { useId, useRef, useState } from "react";
import { documentGroups, findDocument } from "../lib/document-groups.mjs";
import { validateDocument } from "../lib/document-upload.mjs";
export default function DocumentGroups({
  profile,
  documents = [],
  onUpload,
  onReplace,
  onDelete,
}) {
  const input = useRef(null);
  const target = useRef(null);
  const errorId = useId();
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  function receive(file, item, existing) {
    if (!file || existing?.status === "uploading") return;
    const problem = validateDocument(file);
    if (problem) {
      setError(problem);
      return;
    }
    if (existing) onReplace(existing.id, file);
    else onUpload(item.id, file);
    setError("");

  }
  function browse(item, existing) {
    target.current = { item, existing };
    setError("");
    input.current.click();
  }
  return (
    <div className="document-groups">
      <input
        ref={input}
        type="file"
        accept="application/pdf,image/jpeg,image/png,image/webp"
        className="visually-hidden"
        tabIndex={-1}
        aria-label="Choose document"
        aria-describedby={error ? errorId : undefined}
        onChange={(event) => {
          const file = event.target.files?.[0];
          event.target.value = "";
          if (target.current)
            receive(file, target.current.item, target.current.existing);
        }}
      />
      {error && (
        <p id={errorId} role="alert" className="composer-error">
          {error}
        </p>
      )}
      <span role="status" className="visually-hidden">
        {notice}
      </span>
      {documentGroups(profile).map((group) => {
        const count = group.items.filter((item) =>
          { const document = findDocument(documents, item); return document && !["uploading", "error"].includes(document.status); },
        ).length;
        return (
          <details className="document-group" key={group.id} open>
            <summary>
              <strong>{group.name}</strong>
              <span
                className={
                  count === group.items.length
                    ? "document-count is-complete"
                    : "document-count"
                }
              >
                {count} of {group.items.length} uploaded
              </span>
              <span className="document-group-chevron" aria-hidden="true">
                ⌄
              </span>
            </summary>
            <div className="document-group-items">
              {group.items.map((item) => {
                const existing = findDocument(documents, item);
                return (
                  <div
                    key={item.id}
                    className="document-upload-row"
                    aria-busy={existing?.status === "uploading"}
                    onDragOver={(event) => event.preventDefault()}
                    onDrop={(event) => {
                      event.preventDefault();
                      receive(event.dataTransfer.files[0], item, existing);
                    }}
                  >
                    <div>
                      <h3>{item.name}</h3>
                      {existing?.status === "uploading" ? (
                        <p role="status">Uploading {existing.name}…</p>
                      ) : existing?.status === "error" ? (
                        <p role="alert" className="composer-error">{existing.error}</p>
                      ) : existing ? (
                        <p className="document-uploaded-name">
                          <span
                            className="tracker-check is-complete"
                            aria-label="Uploaded"
                          >
                            ✓
                          </span>
                          {existing.name}
                        </p>
                      ) : (
                        <p>Not uploaded</p>
                      )}
                    </div>
                    {existing?.status === "uploading" ? (
                      <div className="document-dropzone" role="status">
                        <progress max={100} value={existing.progress || 0} aria-label={`Uploading ${item.name}`} />
                        <span>{existing.progress || 0}% · {existing.secondsLeft > 0 ? `${existing.secondsLeft}s remaining` : "Finishing…"}</span>
                      </div>
                    ) : existing ? (
                      <div className="workspace-document-actions">
                        <button
                          onClick={() => browse(item, existing)}
                          aria-label={`Re-upload ${item.name}`}
                        >
                          Re-upload
                        </button>
                        <button
                          onClick={() => {
                            onDelete(existing.id);
                            setNotice(`${existing.name} deleted.`);
                          }}
                          aria-label={`Delete ${item.name}`}
                        >
                          Delete
                        </button>
                      </div>
                    ) : (
                      <div className="document-dropzone">
                        <span>Drag and drop your file</span>
                        <button
                          onClick={() => browse(item)}
                          aria-label={`Upload ${item.name}`}
                        >
                          Browse files
                        </button>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </details>
        );
      })}
    </div>
  );
}
