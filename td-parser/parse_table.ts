import { Token } from "moo";
import { AST_TableField, parse_table_field, ParseTableFieldConfiguration } from "./parse_table_field";
import { Tokenizer } from "./create-tokenizer";
import { AST_Token_Source, Token_Source } from "./parser-utility";

export interface AST_Table {
  name: string
  fields: AST_TableField[]
  _source: {
    filename?: string
    _all: AST_Token_Source
    name: Token_Source
    fields: Token_Source
  }
}

export interface ParseTableConfiguration {
  parse_table_field_config?: ParseTableFieldConfiguration
}

export function parse_table(tokenizer: Tokenizer, latest_token: Token, config?: ParseTableConfiguration): AST_Table {
  let l: Token | undefined = latest_token;

  const _all: AST_Token_Source = {
    from_line: l.line,
    from_col: l.col,
    to_line: 0,
    to_col: 0
  };

  let source_name: Token_Source = { col: 0, line: 0 };
  let source_fields: Token_Source = { col: 0, line: 0 };
  
  tokenizer.skipWhitespacesNewlines();
  while (l = tokenizer.next()) {
    if (l.type === 'variable') break;
    throw new Error(`${l.line},${l.col}: Unexpected token ${l.type} with value: "${l.value}"`);
  }

  const name: string = l!.value;
  source_name = {
    line: l!.line,
    col: l!.col
  };
  tokenizer.skipWhitespacesNewlines();
  while (l = tokenizer.next()) {
    if (l.type === 'lbrack') break;
    throw new Error(`${l.line},${l.col}: Unexpected token ${l.type} with value: "${l.value}"`);
  }

  const fields: AST_TableField[] = [];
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
      const field: AST_TableField | undefined = parse_table_field(tokenizer, l, config?.parse_table_field_config);
      if (field) {
        fields.push(field);
      }
      continue;
    }
    throw new Error(`${l.line},${l.col}: Unexpected token ${l.type} with value: "${l.value}"`);
  }

  l = tokenizer.peek();
  _all.to_line = l?.line ?? 0;
  _all.to_col = l?.col ?? 0;

  return {
    name,
    fields,
    _source: {
      filename: config?.parse_table_field_config?.parse_table_field_type_config?.filename,
      _all,
      name: source_name,
      fields: source_fields
    }
  };
}
