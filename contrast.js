/* Contrast between two six-digit hex colors, as WCAG measures it.
   The preview page and scripts/check-contrast.mjs both use this file. */
globalThis.contrastRatio = (first, second) => {
  const light = hex => {
    const [r, g, b] = [1, 3, 5]
      .map(at => parseInt(hex.slice(at, at + 2), 16) / 255)
      .map(value => value <= .04045 ? value / 12.92 : ((value + .055) / 1.055) ** 2.4);
    return .2126 * r + .7152 * g + .0722 * b;
  };
  const [high, low] = [light(first), light(second)].sort((a, b) => b - a);
  return (high + .05) / (low + .05);
};
