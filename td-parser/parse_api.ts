import { Token } from "moo";
import { Tokenizer } from "./create-tokenizer";
import { AST_APIData, parse_api_data, ParseAPIDataConfiguration } from "./parse_api_data";
import { AST_Token_Source, Token_Source } from "./parser-utility";

export interface AST_API {
  method: string
  url_path: string
  data: AST_APIData
  _source: {
    filename?: string
    _all: AST_Token_Source
    method: Token_Source
    url_path: Token_Source
    data: Token_Source
  }
}

export interface ParseAPIConfiguration {
  parse_api_data_config?: ParseAPIDataConfiguration
}

export function parse_api(tokenizer: Tokenizer, latest_token: Token, config?: ParseAPIConfiguration): AST_API {
  let l: Token | undefined = latest_token;

  const _all: AST_Token_Source = {
    from_line: l.line,
    from_col: l.col,
    to_line: 0,
    to_col: 0
  };

  let source_method: Token_Source = { col: 0, line: 0 };
  let source_url_path: Token_Source = { col: 0, line: 0 };
  let source_data: Token_Source = { col: 0, line: 0 };
  
  tokenizer.skipWhitespacesNewlines();
  l = tokenizer.next();
  if (l?.type !== 'variable') {
    throw new Error(`${l?.line},${l?.col}: Unexpected token ${l?.type} with value: "${l?.value}"`);
  }

  const method: string = l!.value;
  tokenizer.skipWhitespacesNewlines();
  l = tokenizer.peek();
  if (l?.type !== 'slash') {
    throw new Error(`${l?.line},${l?.col}: Unexpected token ${l?.type} with value: "${l?.value}"`);
  }

  const url_path = parse_api_url_path(tokenizer, l, { filename: config?.parse_api_data_config?.filename });
  tokenizer.skipWhitespacesNewlines();

  l = tokenizer.peek();
  if (l?.type !== 'lbrack') {
    throw new Error(`${l?.line},${l?.col}: Unexpected token ${l?.type} with value: "${l?.value}"`);
  }

  const data: AST_APIData = parse_api_data(tokenizer, l, config?.parse_api_data_config);

  l = tokenizer.peek();
  _all.to_line = l?.line ?? 0;
  _all.to_col = l?.col ?? 0;

  return {
    method,
    url_path,
    data,
    _source: {
      filename: config?.parse_api_data_config?.filename,
      _all,
      method: source_method,
      url_path: source_url_path,
      data: source_data
    }
  };
}

export interface ParseAPIURLPathConfiguration {
  filename?: string
}

export function parse_api_url_path(tokenizer: Tokenizer, latest_token: Token, config?: ParseAPIURLPathConfiguration): string {
  let l: Token | undefined = latest_token;

  let url_path: string = '';
  while (l = tokenizer.next()) {
    if (l.type === 'whitespace') {
      break;
    }
    if (l.type === 'slash' || l.type === 'variable' || l.type === 'colon') {
      url_path = `${url_path}${l.value}`;
      continue;
    }
    throw new Error(`${l.line},${l.col}: Unexpected token ${l.type} with value: "${l.value}"`);
  }

  return url_path;
}
