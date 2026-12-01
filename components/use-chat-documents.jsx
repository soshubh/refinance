"use client";
import { DOCUMENT_GROUPS, findDocument } from "../lib/document-groups.mjs";
import { useState } from "react";
export default function useChatDocuments(messages, samples = []) {
  const [changes, setChanges] = useState({});
  const [added, setAdded] = useState([]);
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
    documents,
    addDocument: (type, file) =>
      setAdded((current) => [
        ...current,
        { id: crypto.randomUUID(), type, name: file.name, file },
      ]),
    removeDocument: (id) =>
      setChanges((current) => ({ ...current, [id]: null })),
    replaceDocument: (id, file) =>
      setChanges((current) => ({ ...current, [id]: file })),
  };
}
