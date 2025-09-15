import { Token } from "moo";
import { Tokenizer } from "./create-tokenizer";
import { parse_flow_data } from "./parse_flow_data";
import { NVFlowItem } from "./parse_flow_data_item";

export interface NVFlow {
  name: string
  items: NVFlowItem[]
}

export function parse_flow(tokenizer: Tokenizer, latest_token: Token): NVFlow {
  let l: Token | undefined = latest_token;
  
  tokenizer.skipWhitespacesNewlines();
  l = tokenizer.next();
  if (l?.type !== 'variable') {
    throw new Error(`${l?.line},${l?.col}: Unexpected token ${l?.type} with value: "${l?.value}"`);
  }

  const name: string = l!.value;
  tokenizer.skipWhitespacesNewlines();
  l = tokenizer.peek();
  if (l?.type !== 'lbrack') {
    throw new Error(`${l?.line},${l?.col}: Unexpected token ${l?.type} with value: "${l?.value}"`);
  }

  const items: NVFlowItem[] = parse_flow_data(tokenizer, l);
  return { name, items };
}
