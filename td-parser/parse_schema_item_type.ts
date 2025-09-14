import { Token } from "moo";
import { Tokenizer } from "./create-tokenizer";
import { NVSchemaItem } from "./parse_schema_item";
import { parse_schema_data } from "./parse_schema_data";

export interface NVSchemaItemType {
  type: 'inline-schema' | 'normal'
  type_native?: string
  subtype_native?: string
  type_inline_schema?: NVSchemaItem[]
  required?: boolean
  array_dimension?: number
}

export function parse_schema_item_type_normal(tokenizer: Tokenizer, latest_token: Token): NVSchemaItemType {
  let l: Token | undefined = latest_token;

  let type: 'inline-schema' | 'normal' = 'normal';
  const type_native: string = tokenizer.next()!.value;
  let subtype_native: string | undefined;
  let required: boolean = false;

  while (l = tokenizer.peek()) {
    if (l.type === 'whitespace') {
      tokenizer.skipWhitespaces();
      continue;
    }
    if (l.type === 'newline' || l.type === 'rbrack') {
      return {
        type,
        type_native,
        subtype_native,
        required
      };
    }
    if (l.type === 'variable') {
      if (l.value === 'required') {
        required = true;
        tokenizer.next();
        return {
          type,
          type_native,
          subtype_native,
          required
        };
      }
      continue;
    }
    if (l.type === 'dot') {
      if (!type) {
        throw new Error(`${l.line},${l.col}: Unexpected token ${l.type} with value: "${l.value}"`);
      }
      tokenizer.next();
      l = tokenizer.next();
      if (l?.type !== 'variable') {
        throw new Error(`${l?.line},${l?.col}: Unexpected token ${l?.type} with value: "${l?.value}"`);
      }
      subtype_native = l.value;
      continue;
    }
    throw new Error(`${l.line},${l.col}: Unexpected token ${l.type} with value: "${l.value}"`);
  }

  throw new Error(`${l!.line},${l!.col}: Unexpected token ${l!.type} with value: "${l!.value}"`);
}

export function parse_schema_item_type_inline_schema(tokenizer: Tokenizer, latest_token: Token): NVSchemaItemType {
  let l: Token | undefined = latest_token;

  let type: 'inline-schema' | 'normal' = 'inline-schema';
  let type_inline_schema: NVSchemaItem[] = [];
  let required: boolean = false;

  while (l = tokenizer.peek()) {
    if (l.type === 'lbrack') {
      type_inline_schema = parse_schema_data(tokenizer, l);
      continue;
    }
    if (l.type === 'whitespace') {
      tokenizer.skipWhitespaces();
      continue;
    }
    if (l.type === 'newline') {
      return {
        type,
        type_inline_schema,
        required
      };
    }
    if (l.type === 'variable') {
      if (l.value === 'required') {
        required = true;
        tokenizer.next();
        return {
          type,
          type_inline_schema,
          required
        };
      }
    }
    throw new Error(`${l.line},${l.col}: Unexpected token ${l.type} with value: "${l.value}"`);
  }

  throw new Error(`${l!.line},${l!.col}: Unexpected token ${l!.type} with value: "${l!.value}"`);
}
