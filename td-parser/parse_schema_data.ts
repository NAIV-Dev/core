import { Token } from "moo";
import { Tokenizer } from "./create-tokenizer";
import { NVSchemaItem, parse_schema_item, ParseSchemaItemConfiguration } from "./parse_schema_item";

export interface ParseSchemaDataConfiguration {
  parse_schema_item_config?: ParseSchemaItemConfiguration
}

export function parse_schema_data(tokenizer: Tokenizer, latest_token: Token, config?: ParseSchemaDataConfiguration): NVSchemaItem[] {
  let l: Token | undefined = latest_token;

  const items: NVSchemaItem[] = [];
  while (l = tokenizer.peek()) {
    if (l.type === 'lbrack') {
      tokenizer.next();
      continue;
    };
    if (l.type === 'whitespace' || l.type === 'newline') {
      tokenizer.skipWhitespacesNewlines();
      continue;
    };
    if (l.type === 'rbrack') {
      tokenizer.next();
      break;
    };
    if (l.type === 'variable') {
      const item: NVSchemaItem | undefined = parse_schema_item(tokenizer, l, config?.parse_schema_item_config);
      if (item) {
        items.push(item);
      }
      continue;
    }
    throw new Error(`${l.line},${l.col}: Unexpected token ${l.type} with value: "${l.value}"`);
  }  

  return items;
}
