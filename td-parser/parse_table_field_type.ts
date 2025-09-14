import { Token } from "moo";
import { Tokenizer } from "./create-tokenizer";

export interface NVTableFieldTypeAttribute {
  key: string
  type: 'boolean' | 'string' | 'enum-value'
  value: string | number | boolean
}

export interface NVTableFieldType {
  type: string
  subtype?: string
  param1?: number
  param2?: number
  attributes?: NVTableFieldTypeAttribute[]
}

export function parse_table_field_type(tokenizer: Tokenizer, latest_token: Token): NVTableFieldType {
  let l: Token | undefined = latest_token;

  let type: string | undefined;
  let param1: number | undefined;
  let param2: number | undefined;
  let subtype: string | undefined;
  let attributes: NVTableFieldTypeAttribute[] | undefined;

  while (l = tokenizer.peek()) {
    if (l.type === 'variable') {
      if (type) {
        if (!attributes) {
          attributes = [];
        }
        attributes.push(parse_table_field_type_attribute(tokenizer, l));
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
      return { type, param1, param2, subtype, attributes };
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
  
  throw new Error(`${l!.line},${l!.col}: Unexpected token ${l!.type} with value: "${l!.value}"`);
}

function parse_table_field_type_param(tokenizer: Tokenizer, latest_token: Token): (number | undefined)[] {
  let l: Token | undefined = latest_token;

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
      return [];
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
      return [param1, param2];
    }
    throw new Error(`${l.line},${l.col}: Unexpected token ${l.type} with value: "${l.value}"`);
  }

  throw new Error(`${l!.line},${l!.col}: Unexpected token ${l!.type} with value: "${l!.value}"`);
}

function parse_table_field_type_subtype(tokenizer: Tokenizer, latest_token: Token): string {
  let l: Token | undefined = latest_token;

  while (l = tokenizer.peek()) {
    if (l.type === 'whitespace') {
      tokenizer.next();
      continue;
    };
    if (l.type === 'variable') {
      tokenizer.next();
      return l.value;
    }
    throw new Error(`${l.line},${l.col}: Unexpected token ${l.type} with value: "${l.value}"`);
  }

  throw new Error(`${l!.line},${l!.col}: Unexpected token ${l!.type} with value: "${l!.value}"`);
}

function parse_table_field_type_attribute(tokenizer: Tokenizer, latest_token: Token): NVTableFieldTypeAttribute {
  let l: Token | undefined = latest_token;

  let attribute: NVTableFieldTypeAttribute | undefined;

  while (l = tokenizer.peek()) {
    if (l.type === 'single_quoted_string' || l.type === 'double_quoted_string' || l.type === 'number') {
      if (!attribute) {
        throw new Error(`${l.line},${l.col}: Unexpected token ${l.type} with value: "${l.value}"`);
      }
      attribute.type = 'string';
      attribute.value = l.value;
      tokenizer.next();
      return attribute;
    }
    if (l.type === 'variable') {
      if (attribute) {
        attribute.type = 'enum-value';
        attribute.value = l.value;
        tokenizer.next();
        return attribute;
      }
      attribute = {
        key: l.value,
        value: true,
        type: 'boolean'
      };
      tokenizer.next();
      if (tokenizer.peek()?.type == 'eq') {
        tokenizer.next();
        continue;
      }
      return attribute;
    }
    throw new Error(`${l.line},${l.col}: Unexpected token ${l.type} with value: "${l.value}"`);
  }

  throw new Error(`${l!.line},${l!.col}: Unexpected token ${l!.type} with value: "${l!.value}"`);
}
