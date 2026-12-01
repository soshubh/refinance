"use client";
import { useEffect, useState } from "react";
export default function AttachmentPreview({ file }) {
  const [url, setUrl] = useState("");
  const image = /^image\/(png|jpeg|webp|gif|avif|bmp)$/.test(file.type);
  const audio = file.type.startsWith("audio/");
  useEffect(() => {
    if (!image && !audio) return;
    const next = URL.createObjectURL(file);
    setUrl(next);
    return () => URL.revokeObjectURL(next);
  }, [file, image, audio]);
  return (
    <div className="attachment-preview">
      {image && url && <img src={url} alt={file.name} />}
      {!image && !audio && (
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
      )}
      {audio && url && <audio controls src={url} preload="metadata" />}
      <span className="attachment-name">{file.name}</span>
      <span className="attachment-size">
        {file.size < 1024
          ? `${file.size} B`
          : file.size < 1024 * 1024
            ? `${Math.ceil(file.size / 1024)} KB`
            : `${(file.size / 1024 / 1024).toFixed(1)} MB`}
      </span>
    </div>
  );
}
