import { Token } from "moo";
import { Tokenizer } from "./create-tokenizer";
import { NVSchemaItem } from "./parse_schema_item";
import { parse_schema_data } from "./parse_schema_data";
import { NVAPIReturnType, parse_api_data_return_type } from "./parse_api_data_return_type";
import { NVSchemaItemType } from "./parse_schema_item_type";

export interface NVAPIData {
  alias?: string
  descriptions: string[]
  headers?: NVSchemaItem[]
  query?: NVSchemaItem[]
  path?: NVSchemaItem[]
  body?: NVSchemaItem[]
  return_type?: NVAPIReturnType
}

export function parse_api_data(tokenizer: Tokenizer, latest_token: Token): NVAPIData {
  let l: Token | undefined = latest_token;

  const data: NVAPIData = {
    alias: undefined,
    descriptions: [],
    headers: undefined,
    query: undefined,
    path: undefined,
    body: undefined,
    return_type: undefined,
  };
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
          if (data.alias) {
            throw new Error(`${l.line},${l.col}: Unexpected token ${l.type} with value: "${l.value}"`);
          }
          tokenizer.next();
          tokenizer.skipWhitespacesNewlines();
          l = tokenizer.next();
          if (l?.type !== 'variable') {
            throw new Error(`${l?.line},${l?.col}: Unexpected token ${l?.type} with value: "${l?.value}"`);
          }
          data.alias = l.value;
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
          data.descriptions.push(desc_acc);
          continue;
        case 'headers':
        case 'query':
        case 'path':
          const hqp_key = l.value as ('headers' | 'query' | 'path');
          if (data[hqp_key]) {
            throw new Error(`${l?.line},${l?.col}: Unexpected token ${l?.type} with value: "${l?.value}"`);
          }
          tokenizer.next();
          tokenizer.skipWhitespacesNewlines();
          l = tokenizer.peek();
          if (l?.type !== 'lbrack') {
            throw new Error(`${l?.line},${l?.col}: Unexpected token ${l?.type} with value: "${l?.value}"`);
          }
          data[hqp_key] = parse_schema_data(tokenizer, l, {
            parse_schema_item_config: {
              error_on_inline_schema: true
            }
          });
          continue;
        case 'body':
          tokenizer.next();
          tokenizer.skipWhitespacesNewlines();
          l = tokenizer.peek();
          if (l?.type !== 'lbrack') {
            throw new Error(`${l?.line},${l?.col}: Unexpected token ${l?.type} with value: "${l?.value}"`);
          }
          data.body = parse_schema_data(tokenizer, l);
          continue;
        case 'return':
          tokenizer.next();
          tokenizer.skipNewLine();
          data.return_type = parse_api_data_return_type(tokenizer, l);
          continue;
        default:
          throw new Error(`${l.line},${l.col}: Unexpected token ${l.type} with value: "${l.value}"`);
      }
      continue;
    }
    throw new Error(`${l.line},${l.col}: Unexpected token ${l.type} with value: "${l.value}"`);
  }

  return data;
}
