import { Token } from "moo";
import { Tokenizer } from "./create-tokenizer";
import { NVSchemaItem, parse_schema_item } from "./parse_schema_item";

export interface NVSchema {
  name: string
  items: NVSchemaItem[]
}

export function parse_schema(tokenizer: Tokenizer, latest_token: Token): NVSchema {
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

  const items: NVSchemaItem[] = [];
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
      const item: NVSchemaItem | undefined = parse_schema_item(tokenizer, l);
      if (item) {
        items.push(item);
      }
      continue;
    }
    throw new Error(`${l.line},${l.col}: Unexpected token ${l.type} with value: "${l.value}"`);
  }

  return { name, items };
}
