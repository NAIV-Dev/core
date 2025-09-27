import path from "path";
import fs from 'fs';
import { cwd } from "process";
import { Lexer, Token } from "moo";

const moo = require('./moo');
const tokenizer = require('./lexer');

function main(filename: string) {
  if (!fs.existsSync(filename)) {
    throw new Error(`file ${filename} doesnt exist`);
  }
  const code = fs.readFileSync(filename, 'utf-8');
  let lexer: Lexer = moo.compile(tokenizer);
  lexer.reset(code);
  let l: Token | undefined;
  let i = 0;
  while (l = lexer.next()) {
    console.log(`${i} --${l.line},${l.col}: [${l.type}]`, l.value);
  }
  console.log('------- finish --------');
}

// let filename = process.argv[2];
// if (filename) {
//   main(path.resolve(cwd(), filename));
// }
