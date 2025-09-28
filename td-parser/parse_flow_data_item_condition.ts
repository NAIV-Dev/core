import { Token } from "moo";
import { Tokenizer } from "./create-tokenizer";
import { AST_FlowItem } from "./parse_flow_data_item";
import { parse_flow_data } from "./parse_flow_data";
import { AST_Token_Source, Token_Source } from "./parser-utility";

export interface AST_FlowItemCondition {
  yes?: AST_FlowItem[]
  no?: AST_FlowItem[]
  _source: {
    filename?: string
    _all: AST_Token_Source
    yes?: Token_Source
    no?: Token_Source
  }
}

export interface ParseFlowDataItemConditionConfiguration {
  filename?: string
}

export function parse_flow_data_item_condition(tokenizer: Tokenizer, latest_token: Token, config?: ParseFlowDataItemConditionConfiguration): AST_FlowItemCondition {
  let l: Token | undefined = latest_token;

  const _all: AST_Token_Source = {
    from_line: l.line,
    from_col: l.col,
    to_line: 0,
    to_col: 0
  };

  let source_yes: Token_Source | undefined;
  let source_no: Token_Source | undefined;

  tokenizer.skipWhitespacesNewlines();

  let yes: AST_FlowItem[] | undefined;
  let no: AST_FlowItem[] | undefined;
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

  l = tokenizer.peek();
  _all.to_line = l?.line ?? 0;
  _all.to_col = l?.col ?? 0;

  return {
    yes,
    no,
    _source: {
      filename: config?.filename,
      _all,
      yes: source_yes,
      no: source_no,
    }
  };
}
