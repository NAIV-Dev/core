import { Token } from "moo";
import { Tokenizer } from "./create-tokenizer";

export interface NVEnum {
  name: string
  items: string[]
}

export function parse_enum(tokenizer: Tokenizer, latest_token: Token): NVEnum {
  let l: Token | undefined = latest_token;

  tokenizer.skipWhitespacesNewlines();
  while (l = tokenizer.next()) {
    if (l.type === 'variable') break;
    throw new Error(`${l.line},${l.col}: Unexpected token ${l.type} with value: "${l.value}"`);
  }

  const name: string = l!.value;
  tokenizer.skipWhitespacesNewlines();
  while (l = tokenizer.next()) {
    if (l.type === 'lbrack') break;
    throw new Error(`${l.line},${l.col}: Unexpected token ${l.type} with value: "${l.value}"`);
  }

  const items: string[] = [];
  while (l = tokenizer.next()) {
    if (l.type === 'whitespace' || l.type === 'newline') {
      tokenizer.skipWhitespacesNewlines();
      continue;
    };
    if (l.type === 'rbrack') break;
    if (l.type === 'variable') {
      items.push(l.value);
      continue;
    }
    throw new Error(`${l.line},${l.col}: Unexpected token ${l.type} with value: "${l.value}"`);
  }
  
  return { name, items };
}
