import { Token } from "moo";
import { Tokenizer } from "./create-tokenizer";
import { NVFlowItemCondition, parse_flow_data_item_condition } from "./parse_flow_data_item_condition";

export interface NVFlowItem {
  id?: number
  type: 'io' | 'process' | 'condition' | 'goto'
  data: string
  goto_destination_id?: number
  condition_flow?: NVFlowItemCondition
}

export function parse_flow_data_item(tokenizer: Tokenizer, latest_token: Token): NVFlowItem {
  let l: Token | undefined = latest_token;

  let id: number | undefined;
  if (l.type === 'number') {
    id = +l.value;
    tokenizer.next();
    tokenizer.skipWhitespaces();
  }

  l = tokenizer.next();
  let type: 'io' | 'process' | 'condition' | 'goto';
  switch (l?.value) {
    case 'io':
    case 'process':
    case 'condition':
    case 'goto':
      type = l!.value;
      break;
    default:
      throw new Error(`${l?.line},${l?.col}: Unexpected token ${l?.type} with value: "${l?.value}"`);
  }

  tokenizer.skipWhitespaces();
  l = tokenizer.peek();
  if (l?.type == 'newline') {
    throw new Error(`${l.line},${l.col}: Unexpected token ${l.type} with value: "${l.value}"`);
  }

  let data: string = '';
  let goto_destination_id: number | undefined;
  if (type === 'goto') {
    if (l?.type !== 'number') {
      throw new Error(`${l?.line},${l?.col}: Unexpected token ${l?.type} with value: "${l?.value}"`);
    }
    goto_destination_id = +l.value;
    tokenizer.next();
    tokenizer.skipWhitespaces();
    l = tokenizer.peek();
    if (l?.type !== 'newline') {
      throw new Error(`${l?.line},${l?.col}: Unexpected token ${l?.type} with value: "${l?.value}"`);
    }
  } else {
    let break_while = false;
    while (l = tokenizer.peek()) {
      switch (l.type) {
        case 'newline':
          break_while = true;
          break;
        default:
          data = `${data}${l.value}`;
          tokenizer.next();
      }
      if (break_while) {
        break;
      }
    }
  }

  let condition_flow: NVFlowItemCondition | undefined;
  if (type === 'condition') {
    condition_flow = parse_flow_data_item_condition(tokenizer, l!);
  }

  return { id, type, data, goto_destination_id, condition_flow };
}
