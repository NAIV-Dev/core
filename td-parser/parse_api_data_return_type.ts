import { Token } from "moo";
import { Tokenizer } from "./create-tokenizer";
import { AST_SchemaItemType, parse_schema_item_type_inline_schema, parse_schema_item_type_normal } from "./parse_schema_item_type";
import { AST_Token_Source, Token_Source } from "./parser-utility";

export interface AST_APIReturnType {
  kind: 'stream' | 'normal'
  type: AST_SchemaItemType
  _source: {
    filename?: string
    _all: AST_Token_Source
    kind: Token_Source
    type: Token_Source
  }
}

export interface ParseAPIDataReturnTypeConfiguration {
  filename?: string
}

export function parse_api_data_return_type(tokenizer: Tokenizer, latest_token: Token, config?: ParseAPIDataReturnTypeConfiguration): AST_APIReturnType | undefined {
  let l: Token | undefined = latest_token;

  const _all: AST_Token_Source = {
    from_line: l.line,
    from_col: l.col,
    to_line: 0,
    to_col: 0
  };

  let type: AST_SchemaItemType | undefined;
  let kind: 'stream' | 'normal' = 'normal';
  let array_dimension: number = 0;

  let source_kind: Token_Source = { col: 0, line: 0 };
  let source_type: Token_Source = { col: 0, line: 0 };;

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
      // skip if already has return type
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
        source_kind = {
          line: l.line,
          col: l.col,
        };
        tokenizer.skipWhitespaces();
        continue;
      }
      if (l.value === 'array') {
        array_dimension++;
        tokenizer.next();
        tokenizer.skipWhitespaces();
        continue;
      }
      source_type = {
        line: l.line,
        col: l.col,
      };
      type = parse_schema_item_type_normal(tokenizer, l, { filename: config?.filename });
      if (array_dimension > 0) {
        type.array_dimension = array_dimension;
      }
      break;
    }
    if (l.type === 'lbrack') {
      source_type = {
        line: l.line,
        col: l.col,
      };
      type = parse_schema_item_type_inline_schema(tokenizer, l, { filename: config?.filename });
      if (array_dimension > 0) {
        type.array_dimension = array_dimension;
      }
      break;
    }
    throw new Error(`${l.line},${l.col}: Unexpected token ${l.type} with value: "${l.value}"`);
  }

  l = tokenizer.peek();
  _all.to_line = l?.line ?? 0;
  _all.to_col = l?.col ?? 0;

  return {
    type: type!,
    kind,
    _source: {
      filename: config?.filename,
      _all,
      type: source_type,
      kind: source_kind,
    }
  };
}
