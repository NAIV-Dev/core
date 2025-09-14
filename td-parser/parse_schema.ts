import { Token } from "moo";
import { Tokenizer } from "./create-tokenizer";
import { NVSchemaItem, parse_schema_item } from "./parse_schema_item";
import { parse_schema_data } from "./parse_schema_data";

export interface NVSchema {
  name: string
  items: NVSchemaItem[]
}

export function parse_schema(tokenizer: Tokenizer, latest_token: Token): NVSchema {
  let l: Token | undefined = latest_token;
  
  tokenizer.skipWhitespacesNewlines();
  l = tokenizer.next();
  if (l?.type !== 'variable') {
    throw new Error(`${l?.line},${l?.col}: Unexpected token ${l?.type} with value: "${l?.value}"`);
  }

  const name: string = l!.value;
  tokenizer.skipWhitespacesNewlines();
  l = tokenizer.peek();
  if (l?.type !== 'lbrack') {
    throw new Error(`${l?.line},${l?.col}: Unexpected token ${l?.type} with value: "${l?.value}"`);
  }

  const items: NVSchemaItem[] = parse_schema_data(tokenizer, l);
  return { name, items };
}

