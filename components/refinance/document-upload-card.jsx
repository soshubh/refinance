"use client";
import { useRef, useState } from "react";
import AttachmentPreview from "../attachment-preview";
import {
  validateDocument,
  DOCUMENT_REQUESTS,
} from "../../lib/document-upload.mjs";
export default function DocumentUploadCard({
  documentType = "loan_statement",
  onSend,
  disabled = false,
  onAttached,
  completedFiles = [],
}) {
  const request = DOCUMENT_REQUESTS[documentType] || DOCUMENT_REQUESTS.other;
  const input = useRef(null);
  const [files, setFiles] = useState([]);
  const [error, setError] = useState("");
  const [attached, setAttached] = useState(completedFiles.length > 0);
  const [dragging, setDragging] = useState(false);
  function select(incoming) {
    const accepted = [];
    const errors = [];
    for (const file of Array.from(incoming || [])) {
      const problem = validateDocument(file);
      if (problem) {
        errors.push(`${file.name}: ${problem}`);
        continue;
      }
      if (files.length + accepted.length >= 5) {
        errors.push("Attach up to 5 files per request.");
        break;
      }
      accepted.push({ id: crypto.randomUUID(), file });
    }
    setFiles((current) => [...current, ...accepted]);
    setError(errors.join(" "));
  }
  if (attached)
    return (
      <div
        className="document-receipts"
        role="status"
        aria-label="Attached documents"
      >
        {[...completedFiles, ...files.map((item) => item.file.name)].map(
          (name, index) => (
            <div className="document-receipt" key={`${name}-${index}`}>
              <span className="attachment-file-icon" aria-hidden="true">
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9zM14 3v6h6M8 13h8M8 17h5" />
                </svg>
              </span>
              <span className="document-receipt-name">{name}</span>
              <span className="document-receipt-status">Attached</span>
            </div>
          ),
        )}
      </div>
    );
  return (
    <div
      role="group"
      className="document-upload-input"
      aria-label={`Upload ${request.title.toLowerCase()}`}
    >
      <div
        className={`document-dropzone${dragging ? " is-dragging" : ""}`}
        onDragOver={(event) => {
          event.preventDefault();
          if (!disabled && !attached) setDragging(true);
        }}
        onDragLeave={(event) => {
          if (!event.currentTarget.contains(event.relatedTarget))
            setDragging(false);
        }}
        onDrop={(event) => {
          event.preventDefault();
          setDragging(false);
          if (!disabled && !attached) select(event.dataTransfer.files);
        }}
      >
        <input
          ref={input}
          type="file"
          multiple
          accept="application/pdf,image/jpeg,image/png,image/webp"
          className="visually-hidden"
          tabIndex={-1}
          aria-label={`Choose ${request.title.toLowerCase()}`}
          onChange={(event) => {
            select(event.target.files);
            event.target.value = "";
          }}
        />
        {attached &&
          completedFiles.map((name) => (
            <div key={name} className="document-selected-file">
              <span>{name}</span>
              <span className="document-attached">✓ Attached</span>
            </div>
          ))}
        {files.map((item) => (
          <div key={item.id} className="document-selected-file">
            <AttachmentPreview file={item.file} />
            {!attached && (
              <button
                disabled={disabled}
                className="document-remove-file"
                aria-label={`Remove ${item.file.name}`}
                onClick={() =>
                  setFiles((current) =>
                    current.filter((file) => file.id !== item.id),
                  )
                }
              >
                Remove
              </button>
            )}
          </div>
        ))}
        {!attached && files.length < 5 && (
          <button
            type="button"
            className={`document-file-picker${files.length ? " has-files" : ""}`}
            disabled={disabled}
            onClick={() => input.current.click()}
          >
            <span className="document-picker-icon" aria-hidden="true">
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.6"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M12 16V4m-4 4 4-4 4 4M4 15v4a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-4" />
              </svg>
            </span>
            <span className="document-picker-copy">
              <strong>
                {files.length
                  ? "Add another file"
                  : dragging
                    ? "Drop files here"
                    : "Choose files"}
              </strong>
              <span>
                {files.length
                  ? "Up to 5 files per request"
                  : "or drag and drop here"}
              </span>
            </span>
            <span className="document-picker-plus" aria-hidden="true">
              +
            </span>
          </button>
        )}
      </div>
      {error && (
        <p className="composer-error" role="alert">
          {error}
        </p>
      )}
      {attached ? (
        <p className="document-attached" role="status">
          ✓ {files.length + completedFiles.length}{" "}
          {files.length + completedFiles.length === 1 ? "file" : "files"} added
          to this conversation
        </p>
      ) : (
        files.length > 0 && (
          <button
            className="button primary document-attach-button"
            disabled={disabled}
            onClick={() => {
              onSend(
                `I’ve attached ${request.title.toLowerCase()}. Help me with the next step.`,
                files,
              );
              setAttached(true);
              onAttached?.();
            }}
          >
            Add to chat →
          </button>
        )
      )}
    </div>
  );
}
