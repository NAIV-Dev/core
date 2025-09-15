import { Token } from "moo";
import { Tokenizer } from "./create-tokenizer";
import { NVFlowItem } from "./parse_flow_data_item";
import { parse_flow_data } from "./parse_flow_data";

export interface NVFlowItemCondition {
  yes?: NVFlowItem[]
  no?: NVFlowItem[]
}

export function parse_flow_data_item_condition(tokenizer: Tokenizer, latest_token: Token): NVFlowItemCondition {
  let l: Token | undefined = latest_token;

  tokenizer.skipWhitespacesNewlines();

  let yes: NVFlowItem[] | undefined;
  let no: NVFlowItem[] | undefined;
  l = tokenizer.peek();
  if (l?.type == 'variable' && (l.value == 'yes' || l.value == 'no')) {
    tokenizer.next();
    tokenizer.skipWhitespacesNewlines();
    if (l.value === 'yes') {
      yes = parse_flow_data(tokenizer, l);
    }
    if (l.value === 'no') {
      no = parse_flow_data(tokenizer, l);
    }
  }
  tokenizer.skipWhitespacesNewlines();
  l = tokenizer.peek();
  if (l?.type == 'variable' && (l.value == 'yes' || l.value == 'no')) {
    tokenizer.next();
    tokenizer.skipWhitespacesNewlines();
    if ((yes && l.value == 'yes') || (no && l.value == 'no')) {
      throw new Error(`${l.line},${l.col}: Unexpected token ${l.type} with value: "${l.value}"`);
    }
    if (l.value === 'yes') {
      yes = parse_flow_data(tokenizer, l);
    }
    if (l.value === 'no') {
      no = parse_flow_data(tokenizer, l);
    }
  }

  return { yes, no };
}
