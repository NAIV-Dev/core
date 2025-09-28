import { Token } from "moo";
import { Tokenizer } from "./create-tokenizer";
import { AST_Token_Source, Token_Source } from "./parser-utility";

export interface AST_Cron {
  time: string
  title: string
  description: string
  _source: {
    filename?: string
    _all: AST_Token_Source
    time: Token_Source
    title: Token_Source
    description: Token_Source
  }
}

export interface ParseCronConfiguration {
  filename?: string
}

export function parse_cron(tokenizer: Tokenizer, latest_token: Token, config?: ParseCronConfiguration): AST_Cron {
  let l: Token | undefined = latest_token;

  const _all: AST_Token_Source = {
    from_line: l.line,
    from_col: l.col,
    to_line: 0,
    to_col: 0
  };

  let source_time: Token_Source = { col: 0, line: 0 };
  let source_title: Token_Source = { col: 0, line: 0 };
  let source_description: Token_Source = { col: 0, line: 0 };
  
  tokenizer.skipWhitespaces();
  l = tokenizer.next();
  if (l?.type !== 'lsqbrack') {
    throw new Error(`${l?.line},${l?.col}: Unexpected token ${l?.type} with value: "${l?.value}"`);
  }
  
  let time: string = '';
  l = tokenizer.peek();
  while (l?.type !== 'rsqbrack') {
    time = `${time}${l?.value}`;
    l = tokenizer.next();
  }

  tokenizer.skipWhitespaces();

  l = tokenizer.peek();
  if (l?.type !== 'variable') {
    throw new Error(`${l?.line},${l?.col}: Unexpected token ${l?.type} with value: "${l?.value}"`);
  }

  let title: string = '';
  while (l = tokenizer.peek()) {
    let break_while = false;
    switch (l?.type) {
      case 'newline':
        throw new Error(`${l?.line},${l?.col}: Unexpected token ${l?.type} with value: "${l?.value}"`);
      case 'lbrack':
        tokenizer.next();
        break_while = true;
        break;
      default:
        l = tokenizer.next();
        title = `${title}${l?.value}`;
        continue;
    }
    if (break_while) {
      break;
    }
  }

  tokenizer.skipWhitespacesNewlines();
  
  let description: string = '';
  while (l = tokenizer.peek()) {
    let break_while = false;
    switch (l?.type) {
      case 'rbrack':
        tokenizer.next();
        break_while = true;
        break;
      default:
        l = tokenizer.next();
        description = `${description}${l?.value}`;
        continue;
    }
    if (break_while) {
      break;
    }
  }

  l = tokenizer.peek();
  _all.to_line = l?.line ?? 0;
  _all.to_col = l?.col ?? 0;

  return {
    time,
    title: title.trim(),
    description: description.trim(),
    _source: {
      filename: config?.filename,
      _all,
      time: source_time,
      title: source_title,
      description: source_description
    }
  };
}
