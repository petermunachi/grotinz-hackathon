import { expect } from '@jest/globals';

import { validateURL } from '../utils/validateUrl';


describe('validateURL', () => {
  test('should return true for "www.google.com"', () => {
    expect(validateURL('www.google.com')).toBe(true);
  });

  test('should return true for "https://google.com"', () => {
    expect(validateURL('https://google.com')).toBe(true);
  });

  test('should return true for "google.com"', () => {
    expect(validateURL('google.com')).toBe(true);
  });

  test('should return true for "http://example.com"', () => {
    expect(validateURL('http://example.com')).toBe(true);
  });

  test('should return true for "example.org"', () => {
    expect(validateURL('example.org')).toBe(true);
  });

  test('should return true for "https://www.google.com/"', () => {
    expect(validateURL('https://www.google.com/')).toBe(true);
  });

  test('should return false for "invalid_url"', () => {
    expect(validateURL('invalid_url')).toBe(false);
  });

  test('should return false for "invalidUrl"', () => {
    expect(validateURL('invalidUrl')).toBe(false);
  });

  test('should return false for "invalid-url"', () => {
    expect(validateURL('invalid-url')).toBe(false);
  });
});
