export function findCommentMention(value, cursor = value.length) {
  const before = value.slice(0, cursor);
  const match = before.match(/(?:^|[\s(])@([^\s@]*)$/u);
  if (!match) return null;
  const start = before.lastIndexOf('@');
  const rest = value.slice(cursor).match(/^[^\s@]*/u)[0];
  return { start, end: cursor + rest.length, query: match[1] };
}

export function insertCommentMention(value, mention, name) {
  const prefix = `${value.slice(0, mention.start)}@${name} `;
  return { value: prefix + value.slice(mention.end), cursor: prefix.length };
}

export function filterCommentMentions(options, query) {
  const normalized = query.normalize('NFC').toLocaleLowerCase();
  return [...new Set(options.filter(Boolean))].filter((name) => (
    name.normalize('NFC').toLocaleLowerCase().includes(normalized)
  ));
}
