import { Token } from "moo";
import { Tokenizer } from "./create-tokenizer";
import { AST_Token_Source, Token_Source } from "./parser-utility";

export interface AST_TableFieldType {
  type: string
  subtype?: string
  param1?: number
  param2?: number
  attributes?: AST_TableFieldTypeAttribute[]
  _source: {
    filename?: string
    _all: AST_Token_Source
    type: Token_Source
    subtype?: Token_Source
    param1?: Token_Source
    param2?: Token_Source
    attributes?: Token_Source
  }
}

export interface ParseTableFieldTypeConfiguration {
  filename?: string
}

export function parse_table_field_type(tokenizer: Tokenizer, latest_token: Token, config?: ParseTableFieldTypeConfiguration): AST_TableFieldType {
  let l: Token | undefined = latest_token;

  const _all: AST_Token_Source = {
    from_line: l.line,
    from_col: l.col,
    to_line: 0,
    to_col: 0
  };

  let source_type: Token_Source = { col: 0, line: 0 };
  let source_param1: Token_Source | undefined;
  let source_param2: Token_Source | undefined;
  let source_subtype: Token_Source | undefined;
  let source_attributes: Token_Source | undefined;

  let type: string | undefined;
  let param1: number | undefined;
  let param2: number | undefined;
  let subtype: string | undefined;
  let attributes: AST_TableFieldTypeAttribute[] | undefined;

  while (l = tokenizer.peek()) {
    if (l.type === 'variable') {
      if (type) {
        if (!attributes) {
          attributes = [];
        }
        attributes.push(parse_table_field_type_attribute(tokenizer, l, { filename: config?.filename }));
        continue;
      }
      type = l.value;
      tokenizer.next();
      continue;
    };
    if (l.type === 'whitespace') {
      tokenizer.skipWhitespaces();
      continue;
    };
    if (l.type === 'newline') {
      if (!type) {
        throw new Error(`${l.line},${l.col}: Unexpected token ${l.type} with value: "${l.value}"`);
      }
      break;
    }
    if (l.type === 'lparen') {
      if (!type) {
        throw new Error(`${l.line},${l.col}: Unexpected token ${l.type} with value: "${l.value}"`);
      }
      const [p1, p2] = parse_table_field_type_param(tokenizer, l);
      param1 = p1;
      param2 = p2;
      continue;
    }
    if (l.type === 'dot') {
      if (!type) {
        throw new Error(`${l.line},${l.col}: Unexpected token ${l.type} with value: "${l.value}"`);
      }
      if (param1) {
        throw new Error(`${l.line},${l.col}: Unexpected token ${l.type} with value: "${l.value}"`);
      }
      tokenizer.next();
      subtype = parse_table_field_type_subtype(tokenizer, l);
      continue;
    }
    throw new Error(`${l.line},${l.col}: Unexpected token ${l.type} with value: "${l.value}"`);
  }

  l = tokenizer.peek();
  _all.to_line = l?.line ?? 0;
  _all.to_col = l?.col ?? 0;

  return {
    type: type!,
    param1,
    param2,
    subtype,
    attributes,
    _source: {
      filename: config?.filename,
      _all,
      type: source_type,
      param1: source_param1,
      param2: source_param2,
      subtype: source_subtype,
      attributes: source_attributes
    }
  };
}

function parse_table_field_type_param(tokenizer: Tokenizer, latest_token: Token): (number | undefined)[] {
  let l: Token | undefined = latest_token;

  const _all: AST_Token_Source = {
    from_line: l.line,
    from_col: l.col,
    to_line: 0,
    to_col: 0
  };

  let has_open_paren: boolean = false;
  let has_close_paren: boolean = false;
  let param1: number | undefined;
  let param2: number | undefined;

  while (l = tokenizer.peek()) {
    if (l.type === 'lparen') {
      if (has_open_paren) {
        throw new Error(`${l.line},${l.col}: Unexpected token ${l.type} with value: "${l.value}"`);
      }
      has_open_paren = true;
      tokenizer.next();
      continue;
    }
    if (l.type === 'whitespace') {
      tokenizer.next();
      continue;
    };
    if (l.type === 'newline') {
      if (!has_open_paren || !has_close_paren) {
        throw new Error(`${l.line},${l.col}: Unexpected token ${l.type} with value: "${l.value}"`);
      }
      break;
    }
    if (l.type === 'number') {
      if (!has_open_paren || has_close_paren) {
        throw new Error(`${l.line},${l.col}: Unexpected token ${l.type} with value: "${l.value}"`);
      }
      if (param2) {
        throw new Error(`${l.line},${l.col}: Unexpected token ${l.type} with value: "${l.value}"`);
      }
      if (param1 !== undefined) {
        param2 = +l.value;
        tokenizer.next();
        continue;
      }
      param1 = +l.value;
      tokenizer.next();
      continue;
    }
    if (l.type === 'comma') {
      if (!param1) {
        throw new Error(`${l.line},${l.col}: Unexpected token ${l.type} with value: "${l.value}"`);
      }
      if (param2) {
        throw new Error(`${l.line},${l.col}: Unexpected token ${l.type} with value: "${l.value}"`);
      }
      tokenizer.next();
      continue;
    }
    if (l.type === 'rparen') {
      if (!has_open_paren || has_close_paren) {
        throw new Error(`${l.line},${l.col}: Unexpected token ${l.type} with value: "${l.value}"`);
      }
      has_close_paren = true;
      tokenizer.next();
      break;
    }
    throw new Error(`${l.line},${l.col}: Unexpected token ${l.type} with value: "${l.value}"`);
  }

  l = tokenizer.peek();
  _all.to_line = l?.line ?? 0;
  _all.to_col = l?.col ?? 0;

  return [param1, param2];
}

function parse_table_field_type_subtype(tokenizer: Tokenizer, latest_token: Token): string {
  let l: Token | undefined = latest_token;

  const _all: AST_Token_Source = {
    from_line: l.line,
    from_col: l.col,
    to_line: 0,
    to_col: 0
  };

  while (l = tokenizer.peek()) {
    if (l.type === 'whitespace') {
      tokenizer.next();
      continue;
    };
    if (l.type === 'variable') {
      tokenizer.next();
      break;
    }
    throw new Error(`${l.line},${l.col}: Unexpected token ${l.type} with value: "${l.value}"`);
  }

  if (!l) {
    throw new Error(`${l!.line},${l!.col}: Unexpected token ${l!.type} with value: "${l!.value}"`);
  }

  _all.to_line = l?.line ?? 0;
  _all.to_col = l?.col ?? 0;

  return l.value;
}

export interface AST_TableFieldTypeAttribute {
  key: string
  type: 'boolean' | 'string' | 'number' | 'string-literal' | 'string-literal'
  value: string | number | boolean
  _source: {
    filename?: string
    _all: AST_Token_Source
    key: Token_Source
    type: Token_Source
    value: Token_Source
  }
}

export interface ParseTableFieldTypeAttributeConfiguration {
  filename?: string
}

function parse_table_field_type_attribute(tokenizer: Tokenizer, latest_token: Token, config?: ParseTableFieldTypeAttributeConfiguration): AST_TableFieldTypeAttribute {
  let l: Token | undefined = latest_token;

  const _all: AST_Token_Source = {
    from_line: l.line,
    from_col: l.col,
    to_line: 0,
    to_col: 0
  };

  let source_key: Token_Source = { col: 0, line: 0 };
  let source_type: Token_Source = { col: 0, line: 0 };
  let source_value: Token_Source = { col: 0, line: 0 };

  let key: string = '';
  let type: 'boolean' | 'string' | 'number' | 'string-literal' | 'string-literal' = 'boolean';
  let value: string | number | boolean = '';

  while (l = tokenizer.peek()) {
    if (l.type === 'single_quoted_string' || l.type === 'double_quoted_string') {
      if (!key) {
        throw new Error(`${l.line},${l.col}: Unexpected token ${l.type} with value: "${l.value}"`);
      }
      type = 'string';
      value = l.value;
      tokenizer.next();
      break;
    }
    if (l.type === 'number') {
      if (!key) {
        throw new Error(`${l.line},${l.col}: Unexpected token ${l.type} with value: "${l.value}"`);
      }
      type = 'number';
      value = +l.value;
      tokenizer.next();
      break;
    }
    if (l.type === 'variable') {
      if (key) {
        type = 'string-literal';
        value = l.value;
        tokenizer.next();
        while (l = tokenizer.peek()) {
          if (l?.type === 'whitespace' || l?.type === 'newline') {
            break;
          }
          value = `${value}${l?.value}`;
          tokenizer.next();
        }
        break;
      }
      key = l.value;
      value = true;
      type = 'boolean';
      tokenizer.next();
      if (tokenizer.peek()?.type == 'eq') {
        tokenizer.next();
        continue;
      }
      break;
    }
    throw new Error(`${l.line},${l.col}: Unexpected token ${l.type} with value: "${l.value}"`);
  }

  l = tokenizer.peek();
  _all.to_line = l?.line ?? 0;
  _all.to_col = l?.col ?? 0;

  return {
    key,
    type,
    value,
    _source: {
      filename: config?.filename,
      _all,
      key: source_key,
      type: source_type,
      value: source_value,
    }
  };
}
