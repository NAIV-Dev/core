import { Token } from "moo";
import { Tokenizer } from "./create-tokenizer";
import { parse_api_url_path } from "./parse_api";

export interface NVTrigger {
  type: 'one-table' | 'one-api' | 'all-table' | 'all-api'
  event: 'call' | 'insert' | 'update' | 'delete'
  entity_name: string
  description: string
}

export function parse_trigger(tokenizer: Tokenizer, latest_token: Token): NVTrigger {
  let l: Token | undefined = latest_token;
  
  tokenizer.skipWhitespaces();
  l = tokenizer.next();
  if (l?.type !== 'variable' || l.value !== 'on') {
    throw new Error(`${l?.line},${l?.col}: Unexpected token ${l?.type} with value: "${l?.value}"`);
  }

  tokenizer.skipWhitespaces();
  l = tokenizer.next();
  if (l?.type !== 'variable') {
    throw new Error(`${l?.line},${l?.col}: Unexpected token ${l?.type} with value: "${l?.value}"`);
  }

  let event: 'call' | 'insert' | 'update' | 'delete';
  let kind: 'table' | 'api';
  switch (l.value) {
    case 'call':
      kind = 'api';
      event = l.value;
      break;
    case 'update':
    case 'insert':
    case 'delete':
      kind = 'table';
      event = l.value;
      break;
    default:
      throw new Error(`${l?.line},${l?.col}: Unexpected token ${l?.type} with value: "${l?.value}"`);
  }
  
  tokenizer.skipWhitespaces();

  let type: 'one-table' | 'one-api' | 'all-table' | 'all-api';
  let entity_name: string = '';

  // should be "table", "api", or "any"
  l = tokenizer.next();
  if (l?.type !== 'variable') {
    throw new Error(`${l?.line},${l?.col}: Unexpected token ${l?.type} with value: "${l?.value}"`);
  }

  switch (kind) {
    case "table":
      switch (l.value) {
        case 'any':
          type = 'all-table';
          tokenizer.skipWhitespaces();
          l = tokenizer.next();
          if (l?.type !== 'variable') {
            throw new Error(`${l?.line},${l?.col}: Unexpected token ${l?.type} with value: "${l?.value}"`);
          }
          if (l.value !== 'table') {
            throw new Error(`${l?.line},${l?.col}: Unexpected token ${l?.type} with value: "${l?.value}"`);
          }
          break;
        case 'table':
          type = 'one-table';
          tokenizer.skipWhitespaces();
          l = tokenizer.next();
          if (l?.type !== 'variable') {
            throw new Error(`${l?.line},${l?.col}: Unexpected token ${l?.type} with value: "${l?.value}"`);
          }
          entity_name = l.value;
          break;
      }
      break;
    case "api":
      switch (l.value) {
        case 'any':
          type = 'all-api';
          tokenizer.skipWhitespaces();
          l = tokenizer.next();
          if (l?.type !== 'variable') {
            throw new Error(`${l?.line},${l?.col}: Unexpected token ${l?.type} with value: "${l?.value}"`);
          }
          if (l.value !== 'api') {
            throw new Error(`${l?.line},${l?.col}: Unexpected token ${l?.type} with value: "${l?.value}"`);
          }
          break;
        case 'api':
          type = 'one-api';
          tokenizer.skipWhitespaces();
          l = tokenizer.next();
          if (l?.type !== 'variable') {
            throw new Error(`${l?.line},${l?.col}: Unexpected token ${l?.type} with value: "${l?.value}"`);
          }
          entity_name = l.value;
          tokenizer.skipWhitespaces();
          l = tokenizer.peek();
          if (l?.type !== 'slash') {
            throw new Error(`${l?.line},${l?.col}: Unexpected token ${l?.type} with value: "${l?.value}"`);
          }
          entity_name = `${entity_name} ${parse_api_url_path(tokenizer, l)}`;
          break;
      }
      break;
  }

  tokenizer.skipWhitespacesNewlines();
  l = tokenizer.next();
  console.log(l);
  if (l?.type !== 'lbrack') {
    throw new Error(`${l?.line},${l?.col}: Unexpected token ${l?.type} with value: "${l?.value}"`);
  }
  
  tokenizer.skipWhitespacesNewlines();
  let description: string = '';
  while (l = tokenizer.peek()) {
    let break_while = false;
    switch (l?.type) {
      case 'rbrack':
        tokenizer.next();
        break_while = true;
        break;
      default:
        l = tokenizer.next();
        description = `${description}${l?.value}`;
        continue;
    }
    if (break_while) {
      break;
    }
  }

  return { type: type!, event, entity_name, description: description.trim() };
}
