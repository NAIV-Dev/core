import { Token } from "moo";
import { Tokenizer } from "./create-tokenizer";
import { NVFlowItem, parse_flow_data_item } from "./parse_flow_data_item";

export function parse_flow_data(tokenizer: Tokenizer, latest_token: Token): NVFlowItem[] {
  let l: Token | undefined = latest_token;

  const items: NVFlowItem[] = [];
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
      const item: NVFlowItem = parse_flow_data_item(tokenizer, l);
      if (item) {
        items.push(item);
      }
      continue;
    }
    throw new Error(`${l.line},${l.col}: Unexpected token ${l.type} with value: "${l.value}"`);
  }

  return items;
}
