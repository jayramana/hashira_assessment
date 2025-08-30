const fs = require("fs");

const data = JSON.parse(fs.readFileSync("data.json", "utf8"));

console.log("n =", data.keys.n, "k =", data.keys.k);

function charToValue(ch) {
  if (ch >= "0" && ch <= "9") return ch.charCodeAt(0) - "0".charCodeAt(0);
  if (ch >= "a" && ch <= "z")
    return 10 + (ch.charCodeAt(0) - "a".charCodeAt(0));
  if (ch >= "A" && ch <= "Z")
    return 10 + (ch.charCodeAt(0) - "A".charCodeAt(0));
  return -1;
}

function fromBase(str, base) {
  let result = 0n;
  let b = BigInt(base);
  for (let i = 0; i < str.length; i++) {
    let digit = BigInt(charToValue(str[i]));
    result = result * b + digit;
  }
  return result;
}

function lagrangeInterpolation(points) {
  let f0 = 0n;

  for (let i = 0; i < points.length; i++) {
    let xi = points[i].x;
    let yi = points[i].y;

    let num = 1n;
    let den = 1n;

    for (let j = 0; j < points.length; j++) {
      if (i === j) continue;
      let xj = points[j].x;
      num *= -xj;
      den *= (xi - xj);
    }

    f0 += (yi * num) / den;
  }

  return f0;
}

function generateCombinations(arr, k) {
  let result = [];

  function backtrack(start, curr) {
    if (curr.length === k) {
      result.push([...curr]);
      return;
    }
    for (let i = start; i < arr.length; i++) {
      curr.push(arr[i]);
      backtrack(i + 1, curr);
      curr.pop();
    }
  }

  backtrack(0, []);
  return result;
}

const shares = [];
for (let i = 1; i <= data.keys.n; i++) {
  let base = parseInt(data[i].base);
  let valueStr = data[i].value;
  let y = fromBase(valueStr, base);
  let x = BigInt(i);
  shares.push({ x, y });
}

const subsetCollection = generateCombinations(shares, data.keys.k);

const secretVals = [];
for (let subset of subsetCollection) {
  let val = lagrangeInterpolation(subset);
  secretVals.push({ val, subset });
}

const freq = {};
for (let { val } of secretVals) {
  let key = val.toString();
  freq[key] = (freq[key] || 0) + 1;
}
let trueSecret = Object.entries(freq).sort((a, b) => b[1] - a[1])[0][0];

console.log("True Secret f(0):", trueSecret);

let wrongShares = new Set();
for (let { val, subset } of secretVals) {
  if (val.toString() !== trueSecret.toString()) {
    for (let s of subset) {
      wrongShares.add(s.x.toString());
    }
  }
}

console.log("Potential Wrong Shares:", [...wrongShares]);
