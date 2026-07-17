// textNodeLogic.js
// Pure logic for the Text node: {{variable}} extraction and textarea autosize.
// Kept framework-free (no reactflow/zustand imports) so it's directly unit-testable.

export const VARIABLE_REGEX = /\{\{\s*([A-Za-z_$][A-Za-z0-9_$]*)\s*\}\}/g;

export const extractVariables = (text) => {
  if (typeof text !== 'string') return [];

  const matches = [...text.matchAll(VARIABLE_REGEX)].map((match) => match[1]);
  return [...new Set(matches)];
};

// Resizes a textarea to fit its content and returns the new { width, height }.
// minWidth/minHeight keep the node from collapsing below a usable size.
export const computeAutosizeDimensions = (textarea, { minWidth = 200, minHeight = 80 } = {}) => {
  if (!textarea) return { width: minWidth, height: minHeight };

  textarea.style.height = 'auto';
  const height = Math.max(minHeight, textarea.scrollHeight);

  const longestLine = textarea.value
    .split('\n')
    .reduce((longest, line) => Math.max(longest, line.length), 0);
  const width = Math.max(minWidth, longestLine * 8 + 32);

  return { width, height };
};
