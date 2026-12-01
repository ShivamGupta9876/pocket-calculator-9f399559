export function evaluateExpression(expression: string): number | null {
  let position = 0;
  const source = expression.replaceAll("×", "*").replaceAll("÷", "/");

  function skipWhitespace(): void {
    while (true) {
      const character = source[position];
      if (character === undefined || !/\s/u.test(character)) {
        return;
      }
      position += 1;
    }
  }

  function parsePrimary(): number | null {
    skipWhitespace();
    const sign = source[position];

    if (sign === "+" || sign === "-") {
      position += 1;
      const value = parsePrimary();
      if (value === null) {
        return null;
      }
      return sign === "-" ? -value : value;
    }

    const start = position;
    while (true) {
      const character = source[position];
      if (character === undefined || !/[\d.]/u.test(character)) {
        break;
      }
      position += 1;
    }

    if (start === position) {
      return null;
    }

    const value = Number(source.slice(start, position));
    return Number.isFinite(value) ? value : null;
  }

  function parseTerm(): number | null {
    let value = parsePrimary();
    if (value === null) {
      return null;
    }

    while (true) {
      skipWhitespace();
      const operator = source[position];
      if (operator !== "*" && operator !== "/") {
        return value;
      }

      position += 1;
      const next = parsePrimary();
      if (next === null || (operator === "/" && next === 0)) {
        return null;
      }
      value = operator === "*" ? value * next : value / next;
      if (!Number.isFinite(value)) {
        return null;
      }
    }
  }

  function parseExpression(): number | null {
    let value = parseTerm();
    if (value === null) {
      return null;
    }

    while (true) {
      skipWhitespace();
      const operator = source[position];
      if (operator !== "+" && operator !== "-") {
        return value;
      }

      position += 1;
      const next = parseTerm();
      if (next === null) {
        return null;
      }
      value = operator === "+" ? value + next : value - next;
      if (!Number.isFinite(value)) {
        return null;
      }
    }
  }

  if (source.trim() === "") {
    return null;
  }

  const result = parseExpression();
  skipWhitespace();
  return position === source.length ? result : null;
}