import { Token } from "moo";
import { Tokenizer } from "./create-tokenizer";
import { AST_SchemaItem } from "./parse_schema_item";
import { parse_schema_data, ParseSchemaDataConfiguration } from "./parse_schema_data";
import { AST_Token_Source, Token_Source } from "./parser-utility";

export interface AST_Schema {
  name: string
  items: AST_SchemaItem[]
  _source: {
    filename?: string
    _all: AST_Token_Source
    name: Token_Source
    items: Token_Source
  }
}

export interface ParseSchemaConfiguration {
  parse_schema_data_config?: ParseSchemaDataConfiguration
}

export function parse_schema(tokenizer: Tokenizer, latest_token: Token, config?: ParseSchemaConfiguration): AST_Schema {
  let l: Token | undefined = latest_token;

  const _all: AST_Token_Source = {
    from_line: l.line,
    from_col: l.col,
    to_line: 0,
    to_col: 0
  };

  let source_name: Token_Source = { col: 0, line: 0 };
  let source_items: Token_Source = { col: 0, line: 0 };
  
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

  const items: AST_SchemaItem[] = parse_schema_data(tokenizer, l, config?.parse_schema_data_config);

  l = tokenizer.peek();
  _all.to_line = l?.line ?? 0;
  _all.to_col = l?.col ?? 0;

  return {
    name,
    items,
    _source: {
      filename: config?.parse_schema_data_config?.parse_schema_item_config?.filename,
      _all,
      name: source_name,
      items: source_items
    }
  };
}
