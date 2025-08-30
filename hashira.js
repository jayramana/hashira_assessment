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

const generateCombinations = (arr, k) => {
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
};

const shares = [];

for (let i = 1; i <= data.keys.n; i++) {
  let base = parseInt(data[i].base);
  let valueStr = data[i].value;
  let y = fromBase(valueStr, base);
  let x = BigInt(i);
  shares.push({ x, y });
}

const dataset = [];

for (var i = 1; i < 5; i++) {
  let cur = [];
  for (var j = i; j < i + 7; j++) {
    cur.push(j);
  }
  dataset.push(cur);
}

let subsetCollection = [];
subsetCollection = generateCombinations(shares, data.keys.k);

console.log(subsetCollection);
