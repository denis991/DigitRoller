const NUMBER_RUN = /[0-9][0-9.,]*/;

/**
 * Extract the first ASCII numeric run without converting it to Number.
 * This intentionally preserves digit strings and does not provide precision arithmetic.
 *
 * decimalSeparator:
 * - "auto": keep the original last-separator heuristic for backward compatibility.
 * - "." or ",": interpret that separator as decimal and the other as grouping.
 * - "none": treat punctuation as grouping separators and animate integer digits only.
 */
export function parseNumberRun(input, { decimalSeparator = "auto" } = {}) {
  const value = String(input ?? "");
  if (!["auto", ".", ",", "none"].includes(decimalSeparator)) {
    throw new RangeError('decimalSeparator must be "auto", ".", "," or "none".');
  }

  const match = NUMBER_RUN.exec(value);
  if (!match) {
    return { left: value, num: "", right: "", sep: null, ints: "", fracs: "" };
  }

  const left = value.slice(0, match.index);
  const num = match[0];
  const right = value.slice(match.index + num.length);
  let sep = null;
  let intPart = num;
  let fracPart = "";

  if (decimalSeparator === "none") {
    intPart = num.replace(/[.,]/g, "");
  } else if (decimalSeparator === "auto") {
    const lastDot = num.lastIndexOf(".");
    const lastComma = num.lastIndexOf(",");
    if (lastDot > lastComma && lastDot !== -1) {
      sep = ".";
      intPart = num.slice(0, lastDot);
      fracPart = num.slice(lastDot + 1);
    } else if (lastComma > lastDot && lastComma !== -1) {
      sep = ",";
      intPart = num.slice(0, lastComma);
      fracPart = num.slice(lastComma + 1);
    }
    intPart = intPart.replace(/[.,](?=\d{3}(\D|$))/g, "");
  } else {
    sep = decimalSeparator;
    const decimalIndex = num.lastIndexOf(decimalSeparator);
    const groupingSeparator = decimalSeparator === "." ? "," : ".";
    if (decimalIndex !== -1) {
      intPart = num.slice(0, decimalIndex);
      fracPart = num.slice(decimalIndex + 1);
    }
    intPart = intPart.replaceAll(groupingSeparator, "");
  }

  return { left, num, right, sep, ints: intPart, fracs: fracPart };
}
