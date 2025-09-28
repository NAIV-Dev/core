import { Token } from "moo";
import { Tokenizer } from "./create-tokenizer";
import { AST_FlowItem, parse_flow_data_item, ParseFlowDataItemConfiguration } from "./parse_flow_data_item";

export interface ParseFlowDataConfiguration {
  parse_flow_data_item_config?: ParseFlowDataItemConfiguration
}

export function parse_flow_data(tokenizer: Tokenizer, latest_token: Token, config?: ParseFlowDataConfiguration): AST_FlowItem[] {
  let l: Token | undefined = latest_token;

  const items: AST_FlowItem[] = [];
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
    if (l.type === 'variable' || l.type === 'number') {
      const item: AST_FlowItem = parse_flow_data_item(tokenizer, l, config?.parse_flow_data_item_config);
      if (item) {
        items.push(item);
      }
      continue;
    }
    throw new Error(`${l.line},${l.col}: Unexpected token ${l.type} with value: "${l.value}"`);
  }

  return items;
}
