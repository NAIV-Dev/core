import { Token } from "moo";
import { Tokenizer } from "./create-tokenizer";
import { AST_SchemaItem } from "./parse_schema_item";
import { parse_schema_data } from "./parse_schema_data";
import { AST_Token_Source, Token_Source } from "./parser-utility";

export interface AST_SchemaItemType {
  type: 'inline-schema' | 'normal'
  type_native?: string
  subtype_native?: string
  type_inline_schema?: AST_SchemaItem[]
  required?: boolean
  array_dimension?: number
  _source: {
    filename?: string
    _all: AST_Token_Source
    type: Token_Source
    type_native?: Token_Source
    subtype_native?: Token_Source
    type_inline_schema?: Token_Source
    required?: Token_Source
    array_dimension?: Token_Source
  }
}

export interface ParseSchemaItemTypeNormalConfiguration {
  filename?: string
}

export function parse_schema_item_type_normal(tokenizer: Tokenizer, latest_token: Token, config?: ParseSchemaItemTypeNormalConfiguration): AST_SchemaItemType {
  let l: Token | undefined = latest_token;

  const _all: AST_Token_Source = {
    from_line: l.line,
    from_col: l.col,
    to_line: 0,
    to_col: 0
  };

  let source_type: Token_Source = { col: 0, line: 0 };
  let source_type_native: Token_Source | undefined;
  let source_subtype_native: Token_Source | undefined;
  let source_required: Token_Source | undefined;

  let type: 'inline-schema' | 'normal' = 'normal';
  const type_native: string = tokenizer.next()!.value;
  let subtype_native: string | undefined;
  let required: boolean = false;

  while (l = tokenizer.peek()) {
    if (l.type === 'whitespace') {
      tokenizer.skipWhitespaces();
      continue;
    }
    if (l.type === 'newline' || l.type === 'rbrack') {
      break;
    }
    if (l.type === 'variable') {
      if (l.value === 'required') {
        required = true;
        tokenizer.next();
        break;
      }
      if (l.value === 'array') {
        continue;
      }
    }
    if (l.type === 'dot') {
      if (!type) {
        throw new Error(`${l.line},${l.col}: Unexpected token ${l.type} with value: "${l.value}"`);
      }
      tokenizer.next();
      l = tokenizer.next();
      if (l?.type !== 'variable') {
        throw new Error(`${l?.line},${l?.col}: Unexpected token ${l?.type} with value: "${l?.value}"`);
      }
      subtype_native = l.value;
      continue;
    }
    throw new Error(`${l.line},${l.col}: Unexpected token ${l.type} with value: "${l.value}"`);
  }

  l = tokenizer.peek();
  _all.to_line = l?.line ?? 0;
  _all.to_col = l?.col ?? 0;

  return {
    type,
    type_native,
    subtype_native,
    required,
    _source: {
      filename: config?.filename,
      _all,
      type: source_type,
      type_native: source_type_native,
      subtype_native: source_subtype_native,
      required: source_required,
    }
  };
}

export interface ParseSchemaItemTypeInlineConfiguration {
  filename?: string
}

export function parse_schema_item_type_inline_schema(tokenizer: Tokenizer, latest_token: Token, config?: ParseSchemaItemTypeInlineConfiguration): AST_SchemaItemType {
  let l: Token | undefined = latest_token;

  const _all: AST_Token_Source = {
    from_line: l.line,
    from_col: l.col,
    to_line: 0,
    to_col: 0
  };

  let source_type: Token_Source = { col: 0, line: 0 };
  let source_type_inline_schema: Token_Source | undefined;
  let source_required: Token_Source | undefined;

  let type: 'inline-schema' | 'normal' = 'inline-schema';
  let type_inline_schema: AST_SchemaItem[] = [];
  let required: boolean = false;

  while (l = tokenizer.peek()) {
    if (l.type === 'lbrack') {
      type_inline_schema = parse_schema_data(tokenizer, l, { parse_schema_item_config: { filename: config?.filename } });
      continue;
    }
    if (l.type === 'whitespace') {
      tokenizer.skipWhitespaces();
      continue;
    }
    if (l.type === 'newline') {
      break;
    }
    if (l.type === 'variable') {
      if (l.value === 'required') {
        required = true;
        tokenizer.next();
        break;
      }
    }
    throw new Error(`${l.line},${l.col}: Unexpected token ${l.type} with value: "${l.value}"`);
  }

  l = tokenizer.peek();
  _all.to_line = l?.line ?? 0;
  _all.to_col = l?.col ?? 0;

  return {
    type,
    type_inline_schema,
    required,
    _source: {
      filename: config?.filename,
      _all,
      type: source_type,
      type_inline_schema: source_type_inline_schema,
      required: source_required,
    }
  };
}
