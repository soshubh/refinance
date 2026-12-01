"use client";
import DocumentGroups from "./document-groups";
export default function ChatDocuments({
  documents,
  profile,
  onDelete,
  onReplace,
  onUpload,
}) {
  return (
    <section
      className="workspace-documents"
      aria-labelledby="workspace-documents-title"
    >
      <div className="workspace-documents-inner">
        <header>
          <h1 id="workspace-documents-title">Your documents</h1>
          <p>
            {documents.length} attached{" "}
            {documents.length === 1 ? "file" : "files"}
          </p>
        </header>
        <DocumentGroups
          profile={profile}
          documents={documents}
          onDelete={onDelete}
          onReplace={onReplace}
          onUpload={onUpload}
        />
      </div>
    </section>
  );
}
