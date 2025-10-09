import { Token } from "moo";
import { Tokenizer } from "./create-tokenizer";
import { AST_SchemaItem } from "./parse_schema_item";
import { parse_schema_data } from "./parse_schema_data";
import { AST_APIReturnType, parse_api_data_return_type } from "./parse_api_data_return_type";
import { AST_Token_Source, Token_Source } from "./parser-utility";

export interface AST_APIData {
  alias?: string
  descriptions: string[]
  headers?: AST_SchemaItem[]
  query?: AST_SchemaItem[]
  path?: AST_SchemaItem[]
  body?: AST_SchemaItem[]
  return_type?: AST_APIReturnType
  _source: {
    filename?: string
    _all: AST_Token_Source
    alias?: Token_Source
    descriptions: Token_Source
    headers?: Token_Source
    query?: Token_Source
    path?: Token_Source
    body?: Token_Source
    return_type?: Token_Source
  }
}

export interface ParseAPIDataConfiguration {
  filename?: string
}

export function parse_api_data(tokenizer: Tokenizer, latest_token: Token, config?: ParseAPIDataConfiguration): AST_APIData {
  let l: Token | undefined = latest_token;

  const _all: AST_Token_Source = {
    from_line: l.line,
    from_col: l.col,
    to_line: 0,
    to_col: 0
  };

  let source_alias: Token_Source = { col: 0, line: 0 };
  let source_descriptions: Token_Source = { col: 0, line: 0 };
  let source_headers: Token_Source = { col: 0, line: 0 };
  let source_query: Token_Source = { col: 0, line: 0 };
  let source_path: Token_Source = { col: 0, line: 0 };
  let source_body: Token_Source = { col: 0, line: 0 };
  let source_return_type: Token_Source = { col: 0, line: 0 };

  let alias: string | undefined;
  let descriptions: string[] = [];
  let headers: AST_SchemaItem[] | undefined;
  let query: AST_SchemaItem[] | undefined;
  let path: AST_SchemaItem[] | undefined;
  let body: AST_SchemaItem[] | undefined;
  let return_type: AST_APIReturnType | undefined;

  while (l = tokenizer.peek()) {
    if (l.type === 'lbrack') {
      tokenizer.next();
      continue;
    }
    if (l.type === 'whitespace' || l.type === 'newline') {
      tokenizer.skipWhitespacesNewlines();
      continue;
    }
    if (l.type === 'rbrack') {
      tokenizer.next();
      break;
    }
    if (l.type === 'variable') {
      switch (l.value) {
        case 'alias':
          if (alias) {
            throw new Error(`${l.line},${l.col}: Unexpected token ${l.type} with value: "${l.value}"`);
          }
          tokenizer.next();
          tokenizer.skipWhitespacesNewlines();
          l = tokenizer.next();
          if (l?.type !== 'variable') {
            throw new Error(`${l?.line},${l?.col}: Unexpected token ${l?.type} with value: "${l?.value}"`);
          }
          alias = l.value;
          continue;
        case 'description':
          tokenizer.next();
          tokenizer.skipWhitespacesNewlines();
          let desc_acc: string = '';
          let break_while = false;
          while (l = tokenizer.peek()) {
            switch (l.type) {
              case 'newline':
                break_while = true;
                break;
              default:
                desc_acc = `${desc_acc}${l.value}`;
                tokenizer.next();
            }
            if (break_while) {
              break;
            }
          }
          descriptions.push(desc_acc);
          continue;
        case 'headers':
        case 'query':
        case 'path':
          const hqp_key = l.value as ('headers' | 'query' | 'path');
          switch (l.value) {
            case 'headers': if (headers) throw new Error(`${l?.line},${l?.col}: Unexpected token ${l?.type} with value: "${l?.value}"`); break;
            case 'query': if (query) throw new Error(`${l?.line},${l?.col}: Unexpected token ${l?.type} with value: "${l?.value}"`); break;
            case 'path': if (path) throw new Error(`${l?.line},${l?.col}: Unexpected token ${l?.type} with value: "${l?.value}"`); break;
          }
          tokenizer.next();
          tokenizer.skipWhitespacesNewlines();
          l = tokenizer.peek();
          if (l?.type !== 'lbrack') {
            throw new Error(`${l?.line},${l?.col}: Unexpected token ${l?.type} with value: "${l?.value}"`);
          }
          const temp_res = parse_schema_data(tokenizer, l, {
            parse_schema_item_config: {
              error_on_inline_schema: true,
              filename: config?.filename
            }
          });
          switch (hqp_key) {
            case 'headers': headers = temp_res; break;
            case 'query': query = temp_res; break;
            case 'path': path = temp_res; break;
          }
          continue;
        case 'body':
          tokenizer.next();
          tokenizer.skipWhitespacesNewlines();
          l = tokenizer.peek();
          if (l?.type !== 'lbrack') {
            throw new Error(`${l?.line},${l?.col}: Unexpected token ${l?.type} with value: "${l?.value}"`);
          }
          body = parse_schema_data(tokenizer, l, { parse_schema_item_config: { filename: config?.filename } });
          continue;
        case 'return':
          tokenizer.next();
          tokenizer.skipNewLine();
          return_type = parse_api_data_return_type(tokenizer, l, { filename: config?.filename });
          continue;
        default:
          throw new Error(`${l.line},${l.col}: Unexpected token ${l.type} with value: "${l.value}"`);
      }
      continue;
    }
    throw new Error(`${l.line},${l.col}: Unexpected token ${l.type} with value: "${l.value}"`);
  }

  l = tokenizer.peek();
  _all.to_line = l?.line ?? 0;
  _all.to_col = l?.col ?? 0;

  return {
    alias,
    descriptions,
    headers,
    query,
    path,
    body,
    return_type,
    _source: {
      filename: config?.filename,
      _all,
      alias: source_alias,
      descriptions: source_descriptions,
      headers: source_headers,
      query: source_query,
      path: source_path,
      body: source_body,
      return_type: source_return_type,
    }
  };
}
