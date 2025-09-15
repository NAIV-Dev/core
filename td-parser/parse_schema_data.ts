import { Token } from "moo";
import { Tokenizer } from "./create-tokenizer";
import { AST_SchemaItem, parse_schema_item, ParseSchemaItemConfiguration } from "./parse_schema_item";

export interface ParseSchemaDataConfiguration {
  parse_schema_item_config?: ParseSchemaItemConfiguration
}

export function parse_schema_data(tokenizer: Tokenizer, latest_token: Token, config?: ParseSchemaDataConfiguration): AST_SchemaItem[] {
  let l: Token | undefined = latest_token;

  const items: AST_SchemaItem[] = [];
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
      const item: AST_SchemaItem | undefined = parse_schema_item(tokenizer, l, config?.parse_schema_item_config);
      if (item) {
        items.push(item);
      }
      continue;
    }
    throw new Error(`${l.line},${l.col}: Unexpected token ${l.type} with value: "${l.value}"`);
  }

  return items;
}
