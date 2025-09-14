import { Token } from "moo";
import { Tokenizer } from "./create-tokenizer";
import { NVSchemaItemType, parse_schema_item_type_inline_schema, parse_schema_item_type_normal } from "./parse_schema_item_type";

export interface NVSchemaItem {
  key: string
  type: NVSchemaItemType
}

export function parse_schema_item(tokenizer: Tokenizer, latest_token: Token): NVSchemaItem {
  let l: Token | undefined = latest_token;

  const key: string = tokenizer.next()!.value;
  let type: NVSchemaItemType | undefined;
  let array_dimension: number = 0;

  while (l = tokenizer.peek()) {
    if (l.type === 'whitespace') {
      tokenizer.skipWhitespaces();
      continue;
    };
    if (l.type === 'newline' || l.type === 'rbrack') {
      if (!type) {
        throw new Error(`${l.line},${l.col}: Unexpected token ${l.type} with value: "${l.value}"`);
      }
      return { key, type };
    }
    if (l.type === 'variable') {
      if (type) {
        throw new Error(`${l.line},${l.col}: Unexpected token ${l.type} with value: "${l.value}"`);
      }
      if (l.value === 'array') {
        array_dimension++;
        tokenizer.next();
        tokenizer.skipWhitespaces();
        continue;
      }
      type = parse_schema_item_type_normal(tokenizer, l);
      if (array_dimension > 0) {
        type.array_dimension = array_dimension;
      }
      continue;
    }
    if (l.type === 'lbrack') {
      type = parse_schema_item_type_inline_schema(tokenizer, l);
      if (array_dimension > 0) {
        type.array_dimension = array_dimension;
      }
      continue;
    }
    throw new Error(`${l.line},${l.col}: Unexpected token ${l.type} with value: "${l.value}"`);
  }

  throw new Error(`${l!.line},${l!.col}: Unexpected token ${l!.type} with value: "${l!.value}"`);
}
