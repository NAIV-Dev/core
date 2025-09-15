import { Token } from "moo";
import { Tokenizer } from "./create-tokenizer";
import { NVSchemaItemType, parse_schema_item_type_inline_schema, parse_schema_item_type_normal } from "./parse_schema_item_type";

export interface NVAPIReturnType {
  kind: 'stream' | 'normal'
  type: NVSchemaItemType
}

export function parse_api_data_return_type(tokenizer: Tokenizer, latest_token: Token): NVAPIReturnType | undefined {
  let l: Token | undefined = latest_token;

  let type: NVSchemaItemType | undefined;
  let kind: 'stream' | 'normal' = 'normal';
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
      break;
    }
    if (l.type === 'variable') {
      if (type) {
        throw new Error(`${l.line},${l.col}: Unexpected token ${l.type} with value: "${l.value}"`);
      }
      if (l.value === 'stream') {
        tokenizer.next();
        tokenizer.skipWhitespaces();
        l = tokenizer.next();
        if (l?.type !== 'variable') {
          throw new Error(`${l?.line},${l?.col}: Unexpected token ${l?.type} with value: "${l?.value}"`);
        }
        if (l.value !== 'of') {
          throw new Error(`${l.line},${l.col}: Unexpected token ${l.type} with value: "${l.value}"`);
        }
        kind = 'stream';
        tokenizer.skipWhitespaces();
        continue;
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
      break;
    }
    if (l.type === 'lbrack') {
      type = parse_schema_item_type_inline_schema(tokenizer, l);
      if (array_dimension > 0) {
        type.array_dimension = array_dimension;
      }
      break;
    }
    throw new Error(`${l.line},${l.col}: Unexpected token ${l.type} with value: "${l.value}"`);
  }

  return { type: type!, kind };
}
