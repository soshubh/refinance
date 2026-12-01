// Explicit emphasis metadata keeps user-supplied text escaped by React.
export default function ChatMessageText({ text, emphasis = [] }) {
  const ranges = emphasis
    .map((value) => ({ value, index: text.indexOf(value) }))
    .filter((item) => item.index >= 0)
    .sort((a, b) => a.index - b.index);
  const parts = [];
  let cursor = 0;
  for (const { value, index } of ranges) {
    if (index < cursor) continue;
    parts.push(text.slice(cursor, index));
    parts.push(<strong key={index}>{value}</strong>);
    cursor = index + value.length;
  }
  parts.push(text.slice(cursor));
  return parts;
}
