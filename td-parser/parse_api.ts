import { Token } from "moo";
import { Tokenizer } from "./create-tokenizer";
import { NVAPIData, parse_api_data } from "./parse_api_data";

export interface NVAPI {
  method: string
  url_path: string
  data: NVAPIData
}

export function parse_api(tokenizer: Tokenizer, latest_token: Token): NVAPI {
  let l: Token | undefined = latest_token;
  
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

  const url_path = parse_api_url_path(tokenizer, l);
  tokenizer.skipWhitespacesNewlines();

  l = tokenizer.peek();
  if (l?.type !== 'lbrack') {
    throw new Error(`${l?.line},${l?.col}: Unexpected token ${l?.type} with value: "${l?.value}"`);
  }

  const data: NVAPIData = parse_api_data(tokenizer, l);
  return { method, url_path, data };
}

export function parse_api_url_path(tokenizer: Tokenizer, latest_token: Token): string {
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
