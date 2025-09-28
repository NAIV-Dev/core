import { Token } from "moo";
import { Tokenizer } from "./create-tokenizer";
import { AST_FlowItemCondition, parse_flow_data_item_condition } from "./parse_flow_data_item_condition";
import { AST_Token_Source, Token_Source } from "./parser-utility";

export interface AST_FlowItem {
  id?: number
  type: 'io' | 'process' | 'condition' | 'goto'
  data: string
  goto_destination_id?: number
  condition_flow?: AST_FlowItemCondition
  _source: {
    filename?: string
    _all: AST_Token_Source
    id?: Token_Source
    type: Token_Source
    data: Token_Source
    goto_destination_id?: Token_Source
    condition_flow?: Token_Source
  }
}

export interface ParseFlowDataItemConfiguration {
  filename?: string
}

export function parse_flow_data_item(tokenizer: Tokenizer, latest_token: Token, config?: ParseFlowDataItemConfiguration): AST_FlowItem {
  let l: Token | undefined = latest_token;

  const _all: AST_Token_Source = {
    from_line: l.line,
    from_col: l.col,
    to_line: 0,
    to_col: 0
  };

  let source_id: Token_Source | undefined;
  let source_type: Token_Source = { col: 0, line: 0 };
  let source_data: Token_Source = { col: 0, line: 0 };
  let source_goto_destination_id: Token_Source | undefined;
  let source_condition_flow: Token_Source | undefined;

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

  let condition_flow: AST_FlowItemCondition | undefined;
  if (type === 'condition') {
    condition_flow = parse_flow_data_item_condition(tokenizer, l!, { filename: config?.filename });
  }

  l = tokenizer.peek();
  _all.to_line = l?.line ?? 0;
  _all.to_col = l?.col ?? 0;

  return {
    id,
    type,
    data,
    goto_destination_id,
    condition_flow,
    _source: {
      filename: config?.filename,
      _all,
      id: source_id,
      type: source_type,
      data: source_data,
      goto_destination_id: source_goto_destination_id,
      condition_flow: source_condition_flow
    }
  };
}
