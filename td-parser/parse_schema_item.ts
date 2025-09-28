import { Token } from "moo";
import { Tokenizer } from "./create-tokenizer";
import { AST_SchemaItemType, parse_schema_item_type_inline_schema, parse_schema_item_type_normal } from "./parse_schema_item_type";
import { AST_Token_Source, Token_Source } from "./parser-utility";

export interface AST_SchemaItem {
  key: string
  type: AST_SchemaItemType
  _source: {
    filename?: string
    _all: AST_Token_Source
    key: Token_Source
    type: Token_Source
  }
}

export interface ParseSchemaItemConfiguration {
  filename?: string
  
  // only parse native type and throws error when inline schema found
  error_on_inline_schema?: boolean
}

export function parse_schema_item(tokenizer: Tokenizer, latest_token: Token, config?: ParseSchemaItemConfiguration): AST_SchemaItem {
  let l: Token | undefined = latest_token;

  const _all: AST_Token_Source = {
    from_line: l.line,
    from_col: l.col,
    to_line: 0,
    to_col: 0
  };

  let source_key: Token_Source = { col: 0, line: 0 };
  let source_type: Token_Source = { col: 0, line: 0 };

  const key: string = tokenizer.next()!.value;
  let type: AST_SchemaItemType | undefined;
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
      if (config?.error_on_inline_schema) {
        throw new Error(`${l.line},${l.col}: Unexpected token ${l.type} with value: "${l.value}"`);
      }
      type = parse_schema_item_type_inline_schema(tokenizer, l);
      if (array_dimension > 0) {
        type.array_dimension = array_dimension;
      }
      continue;
    }
    throw new Error(`${l.line},${l.col}: Unexpected token ${l.type} with value: "${l.value}"`);
  }

  l = tokenizer.peek();
  _all.to_line = l?.line ?? 0;
  _all.to_col = l?.col ?? 0;

  return {
    key,
    type: type!,
    _source: {
      filename: config?.filename,
      _all,
      key: source_key,
      type: source_type
    }
  };
}
