import { Token } from "moo";
import { Tokenizer } from "./create-tokenizer";

export interface NVCron {
  time: string
  title: string
  description: string
}

export function parse_cron(tokenizer: Tokenizer, latest_token: Token): NVCron {
  let l: Token | undefined = latest_token;
  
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

  return { time, title: title.trim(), description: description.trim() };
}
