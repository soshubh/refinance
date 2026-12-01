"use client";
import { DOCUMENT_GROUPS, findDocument } from "../lib/document-groups.mjs";
import { useRef, useState } from "react";
export default function useChatDocuments(messages, samples = []) {
  const [changes, setChanges] = useState({});
  const [added, setAdded] = useState([]);
  const [transfers, setTransfers] = useState({});
  const active = useRef(new Set());
  async function attach(id, file, commit) {
    if (active.current.has(id)) return;
    active.current.add(id);
    const duration = 5000;
    const started = performance.now();
    const updateProgress = () => {
      const elapsed = Math.min(performance.now() - started, duration);
      setTransfers(current => ({ ...current, [id]: {
        status: "uploading",
        progress: Math.min(99, Math.floor(elapsed / duration * 100)),
        secondsLeft: Math.ceil((duration - elapsed) / 1000),
      } }));
    };
    updateProgress();
    const ticker = setInterval(updateProgress, 100);
    try {
      // Files stay local in this prototype. Read the file before marking it ready.
      // Keep feedback visible long enough to distinguish pending from completed.
      await Promise.all([file.arrayBuffer(), new Promise(resolve => setTimeout(resolve, duration))]);
      clearInterval(ticker);
      commit();
      setTransfers(current => ({ ...current, [id]: { status: "ready" } }));
    } catch {
      clearInterval(ticker);
      setTransfers(current => ({ ...current, [id]: { status: "error", error: "Couldn’t attach this file. Please try again." } }));
    } finally {
      clearInterval(ticker);
      active.current.delete(id);
    }
  }
  const source = [
    ...added,
    ...samples.map((name) => ({ id: `sample:${name}`, name, sample: true })),
    ...messages.flatMap((message, messageIndex) =>
      (message.attachments || []).map((item, fileIndex) => ({
        id: item.id || `message:${messageIndex}:${fileIndex}`,
        name: (item.file || item).name,
        file: item.file || item,
      })),
    ),
  ];
  const documents = source
    .filter((item) => changes[item.id] !== null)
    .map((item) =>
      changes[item.id]
        ? {
            ...item,
            type:
              item.type ||
              DOCUMENT_GROUPS.flatMap((group) => group.items).find(
                (requirement) => findDocument([item], requirement),
              )?.id,
            name: changes[item.id].name,
            file: changes[item.id],
            sample: false,
          }
        : item,
    );
  return {
    documents: documents.map(document => ({ ...document, ...transfers[document.id] })),
    addDocument: (type, file) => {
      const id = crypto.randomUUID();
      setAdded(current => [...current, { id, type, name: file.name, file }]);
      return attach(id, file, () => {});
    },
    removeDocument: (id) =>
      setChanges((current) => ({ ...current, [id]: null })),
    replaceDocument: (id, file) => attach(id, file, () =>
      setChanges(current => ({ ...current, [id]: file }))),
  };
}
