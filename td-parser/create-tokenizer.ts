import { Lexer, Token } from "moo";

const moo = require('../lexpar/lexer/moo');
const tokenizer = require('../lexpar/lexer/lexer');

export class Tokenizer {
  private pos: number = 0;
  private tokens: Token[] = [];

  constructor(code: string) {
    const lexer: Lexer = moo.compile(tokenizer);
    lexer.reset(code);
    let l: Token | undefined;
    while (l = lexer.next()) this.tokens.push(l);
  }

  next(): Token | undefined {
    return this.tokens[this.pos++];
  }

  skipWhitespaces(spaces_token: string = 'whitespace') {
    while (this.tokens[this.pos].type === spaces_token) this.pos++;
  }

  skipNewLine(newline_token: string = 'newline') {
    while (this.tokens[this.pos].type === newline_token) this.pos++;
  }

  skipWhitespacesNewlines(spaces_token: string = 'whitespace', newline_token: string = 'newline') {
    while ([spaces_token, newline_token].includes(this.tokens[this.pos].type || '')) this.pos++;
  }

  peek(): Token | undefined {
    return this.tokens[this.pos];
  }
}
