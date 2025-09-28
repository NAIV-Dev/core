import { Token } from "moo";
import { Tokenizer } from "./create-tokenizer";
import { AST_Token_Source, Token_Source } from "./parser-utility";

export interface AST_Enum {
  name: string
  items: string[]
  _source: {
    filename?: string
    _all: AST_Token_Source
    name: Token_Source
    items: Token_Source
  }
}

export interface ParseEnumConfiguration {
  filename?: string
}

export function parse_enum(tokenizer: Tokenizer, latest_token: Token, config?: ParseEnumConfiguration): AST_Enum {
  let l: Token | undefined = latest_token;

  const _all: AST_Token_Source = {
    from_line: l.line,
    from_col: l.col,
    to_line: 0,
    to_col: 0
  };

  tokenizer.skipWhitespacesNewlines();
  while (l = tokenizer.next()) {
    if (l.type === 'variable') break;
    throw new Error(`${l.line},${l.col}: Unexpected token ${l.type} with value: "${l.value}"`);
  }

  const name: string = l!.value;
  const source_name: Token_Source = {
    line: l!.line,
    col: l!.col
  };
  tokenizer.skipWhitespacesNewlines();
  while (l = tokenizer.next()) {
    if (l.type === 'lbrack') break;
    throw new Error(`${l.line},${l.col}: Unexpected token ${l.type} with value: "${l.value}"`);
  }

  const items: string[] = [];
  const source_items: Token_Source = {
    line: l!.line,
    col: l!.col
  };
  while (l = tokenizer.next()) {
    if (l.type === 'whitespace' || l.type === 'newline') {
      tokenizer.skipWhitespacesNewlines();
      continue;
    }
    if (l.type === 'rbrack') break;
    if (l.type === 'variable') {
      items.push(l.value);
      continue;
    }
    throw new Error(`${l.line},${l.col}: Unexpected token ${l.type} with value: "${l.value}"`);
  }

  l = tokenizer.peek();
  _all.to_line = l?.line ?? 0;
  _all.to_col = l?.col ?? 0;
  
  return {
    name,
    items,
    _source: {
      filename: config?.filename,
      _all,
      name: source_name,
      items: source_items
    }
  };
}
