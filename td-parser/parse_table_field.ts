import { Token } from "moo";
import { Tokenizer } from "./create-tokenizer";
import { AST_TableFieldType, parse_table_field_type, ParseTableFieldTypeConfiguration } from "./parse_table_field_type";
import { AST_Token_Source, Token_Source } from "./parser-utility";
import { ParseTableConfiguration } from "./parse_table";

export interface AST_TableField {
  column_name: string
  type: AST_TableFieldType
  _source: {
    filename?: string
    _all: AST_Token_Source
    column_name: Token_Source
    type: Token_Source
  }
}

export interface ParseTableFieldConfiguration {
  parse_table_field_type_config?: ParseTableFieldTypeConfiguration
}

export function parse_table_field(tokenizer: Tokenizer, latest_token: Token, config?: ParseTableFieldConfiguration): AST_TableField | undefined {
  let l: Token | undefined = latest_token;

  const _all: AST_Token_Source = {
    from_line: l.line,
    from_col: l.col,
    to_line: 0,
    to_col: 0
  };

  let source_column_name: Token_Source = { col: 0, line: 0 };
  let source_type: Token_Source = { col: 0, line: 0 };

  const column_name: string = tokenizer.next()!.value;
  let type: AST_TableFieldType | undefined;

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
      type = parse_table_field_type(tokenizer, l, config?.parse_table_field_type_config);
      continue;
    }
    throw new Error(`${l.line},${l.col}: Unexpected token ${l.type} with value: "${l.value}"`);
  }

  l = tokenizer.peek();
  _all.to_line = l?.line ?? 0;
  _all.to_col = l?.col ?? 0;
  
  return {
    column_name,
    type: type!,
    _source: {
      filename: config?.parse_table_field_type_config?.filename,
      _all,
      column_name: source_column_name,
      type: source_type
    }
  };
}
