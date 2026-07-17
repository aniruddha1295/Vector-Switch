import { extractVariables } from './textNodeLogic';

describe('extractVariables', () => {
  test('extracts a single valid variable', () => {
    expect(extractVariables('{{foo}}')).toEqual(['foo']);
  });

  test('extracts multiple distinct variables', () => {
    expect(extractVariables('{{foo}} and {{bar}}')).toEqual(['foo', 'bar']);
  });

  test('deduplicates a repeated variable name', () => {
    expect(extractVariables('{{foo}} {{foo}}')).toEqual(['foo']);
  });

  test('allows identifiers starting with underscore or dollar sign', () => {
    expect(extractVariables('{{_foo}} {{$bar}}')).toEqual(['_foo', '$bar']);
  });

  test('ignores an identifier starting with a digit', () => {
    expect(extractVariables('{{1abc}}')).toEqual([]);
  });

  test('ignores empty braces', () => {
    expect(extractVariables('{{}}')).toEqual([]);
  });

  test('tolerates whitespace inside braces', () => {
    expect(extractVariables('{{ foo }}')).toEqual(['foo']);
  });

  test('returns an empty array for null/undefined/non-string input', () => {
    expect(extractVariables(null)).toEqual([]);
    expect(extractVariables(undefined)).toEqual([]);
    expect(extractVariables(42)).toEqual([]);
  });

  test('returns an empty array when there are no variables', () => {
    expect(extractVariables('just plain text')).toEqual([]);
  });
});
