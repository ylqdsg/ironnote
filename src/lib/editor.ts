export interface InsertResult {
  text: string;
  cursor: number;
}

export function insertTokenAtCursor(
  current: string,
  selectionStart: number,
  selectionEnd: number,
  token: string,
): InsertResult {
  const before = current.slice(0, selectionStart);
  const after = current.slice(selectionEnd);
  const prevChar = before.slice(-1);
  const nextChar = after[0] ?? '';
  const hasLeadingBreak = before.length === 0 || /\s/.test(prevChar);
  const hasTrailingBreak = after.length === 0 || /\s/.test(nextChar);

  if (token === '()') {
    const lead = hasLeadingBreak ? '' : ' ';
    const trail = hasTrailingBreak ? '' : ' ';
    const text = `${before}${lead}()${trail}${after}`;
    const cursor = before.length + lead.length + 1;
    return { text, cursor };
  }

  if (token === 'kg' || token === 'lb') {
    const gluedToDigit = /\d$/.test(before);
    const lead = gluedToDigit || hasLeadingBreak ? '' : ' ';
    const suffix = after.length === 0 || !/\s/.test(nextChar) || after.startsWith('\n') ? ' ' : '';
    const text = `${before}${lead}${token}${suffix}${after}`;
    const cursor = before.length + lead.length + token.length + suffix.length;
    return { text, cursor };
  }

  if (token === '+') {
    const lead = hasLeadingBreak ? '' : ' ';
    const text = `${before}${lead}+${after}`;
    const cursor = before.length + lead.length + 1;
    return { text, cursor };
  }

  const lead = hasLeadingBreak ? '' : ' ';
  const trail = after.length === 0 || !/\s/.test(nextChar) ? ' ' : '';
  const text = `${before}${lead}${token}${trail}${after}`;
  const cursor = before.length + lead.length + token.length + trail.length;
  return { text, cursor };
}
