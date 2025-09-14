import { Token } from "moo";
import { Tokenizer } from "./create-tokenizer";
import { NVTableFieldType, parse_table_field_type } from "./parse_table_field_type";

export interface NVTableField {
  column_name: string
  type: NVTableFieldType
}

export function parse_table_field(tokenizer: Tokenizer, latest_token: Token): NVTableField | undefined {
  let l: Token | undefined = latest_token;

  const column_name: string = tokenizer.next()!.value;
  let type: NVTableFieldType | undefined;

  while (l = tokenizer.peek()) {
    if (l.type === 'whitespace') {
      tokenizer.skipWhitespaces();
      continue;
    };
    if (l.type === 'newline' || l.type === 'rbrack') {
      if (!type) {
        throw new Error(`${l.line},${l.col}: Unexpected token ${l.type} with value: "${l.value}"`);
      }
      return { column_name, type };
    }
    if (l.type === 'variable') {
      if (type) {
        throw new Error(`${l.line},${l.col}: Unexpected token ${l.type} with value: "${l.value}"`);
      }
      type = parse_table_field_type(tokenizer, l);
      continue;
    }
    throw new Error(`${l.line},${l.col}: Unexpected token ${l.type} with value: "${l.value}"`);
  }
  
  throw new Error(`${l!.line},${l!.col}: Unexpected token ${l!.type} with value: "${l!.value}"`);
}
