import path from "path";
import fs from 'fs';
import { cwd } from "process";

const moo = require('./moo');
const tokenizer = require('./lexer');

interface Token {
  type: string
  value: string
  text: string
  offset: number
  lineBreaks: number
  line: number
  col: number
}

function main(filename: string) {
  if (!fs.existsSync(filename)) {
    throw new Error(`file ${filename} doesnt exist`);
  }
  const code = fs.readFileSync(filename, 'utf-8');
  let lexer = moo.compile(tokenizer);
  lexer.reset(code);
  let l: Token;
  while (l = lexer.next()) {
    console.log(`${l.line},${l.col}: [${l.type}]`, l.value);
  }
  console.log('------- finish --------');
}

let filename = process.argv[2];
if (filename) {
  main(path.resolve(cwd(), filename));
}
