// This file is all AI-generated
function simplifyUnion(types) {
  types = [...new Set(types)];

  // A union containing unknown accepts everything.
  if (types.includes("unknown")) return ["unknown"];

  // Remove types covered by another union member.
  return types.filter((type, i) => {
    return !types.some((other, j) => {
      if (i === j) return false;

      // T[] is covered by (T | U)[]
      if (other.endsWith("[]")) {
        const otherInner = other.slice(0, -2);
        const currentInner = type.endsWith("[]")
          ? type.slice(0, -2)
          : null;

        if (!currentInner) return false;

        const otherMembers = splitUnion(otherInner);
        const currentMembers = splitUnion(currentInner);

        return currentMembers.every(member =>
          otherMembers.includes(member)
        );
      }

      // Direct union coverage.
      return splitUnion(other).includes(type);
    });
  });
}

function splitUnion(type) {
  const result = [];
  let depth = 0;
  let start = 0;

  for (let i = 0; i < type.length; i++) {
    if (type[i] === "(" || type[i] === "{") depth++;
    if (type[i] === ")" || type[i] === "}") depth--;

    if (type.slice(i, i + 3) === " | " && depth === 0) {
      result.push(type.slice(start, i));
      start = i + 3;
      i += 2;
    }
  }

  result.push(type.slice(start));
  return result;
}

function inferType(values, depth = 0) {
  const types = new Set();
  const objects = [];

  for (const value of values) {
    if (value === null) {
      types.add("null");
    } else if (Array.isArray(value)) {
      const elements = value.flat(Infinity);
      types.add(elements.length
        ? `(${inferType(elements, depth + 1)})[]`
        : "unknown[]");
    } else if (typeof value === "object") {
      objects.push(value);
    } else {
      types.add(typeof value);
    }
  }

  if (objects.length) {
    types.add(inferObject(objects, depth + 1));
  }

  return simplifyUnion([...types]).join(" | ");
}

function inferObject(objects, depth = 0) {
  const keys = new Set(objects.flatMap(Object.keys));
  const lines = [];

  for (const key of keys) {
    const values = [];
    let count = 0;

    for (const obj of objects) {
      if (Object.hasOwn(obj, key)) {
        count++;
        values.push(obj[key]);
      }
    }

    const optional = count < objects.length ? "?" : "";
    const type = inferType(values, depth + 1);

    lines.push(
      `${"  ".repeat(depth + 1)}${JSON.stringify(key)}${optional}: ${type};`
    );
  }

  return `{\n${lines.join("\n")}\n${"  ".repeat(depth)}}`;
}

function generateType(data, name = "GeneratedType") {
  if (!Array.isArray(data) || !data.length) {
    throw new Error("Expected a non-empty array");
  }

  return `type ${name} = ${inferObject(data)};`;
}
