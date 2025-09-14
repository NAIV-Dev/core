import { Token } from "moo";
import { NVTableField, parse_table_field } from "./parse_table_field";
import { Tokenizer } from "./create-tokenizer";

export interface NVTable {
  name: string
  fields: NVTableField[]
}

export function parse_table(tokenizer: Tokenizer, latest_token: Token): NVTable {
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

  const fields: NVTableField[] = [];
  while (l = tokenizer.peek()) {
    if (l.type === 'whitespace' || l.type === 'newline') {
      tokenizer.skipWhitespacesNewlines();
      continue;
    };
    if (l.type === 'rbrack') {
      tokenizer.next();
      break;
    };
    if (l.type === 'variable') {
      const field: NVTableField | undefined = parse_table_field(tokenizer, l);
      if (field) {
        fields.push(field);
      }
      continue;
    }
    throw new Error(`${l.line},${l.col}: Unexpected token ${l.type} with value: "${l.value}"`);
  }

  return { name, fields };
}
