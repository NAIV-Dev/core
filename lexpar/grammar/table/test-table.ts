import fs from "fs";
import nearley from "nearley";
import path from "path";
import { cwd } from "process";

function main(filename: string) {
  if (!fs.existsSync(filename)) {
    throw new Error(`file ${filename} doesnt exist`);
  }
  const code = fs.readFileSync(filename, "utf-8");
  const grammar = require("./table.js");

  const parser = new nearley.Parser(nearley.Grammar.fromCompiled(grammar));
  parser.feed(code);

  if (parser.results.length > 1) {
    console.log("parser results", parser.results.length);
    console.log("result", JSON.stringify(parser.results, null, 2));
    throw new Error(`Syntax ambiguity`);
  }

  console.log(JSON.stringify(parser.results[0], null, 2));
  console.log("------- finish --------");
}

let filename = process.argv[2];
if (filename) {
  main(path.resolve(cwd(), filename));
}
