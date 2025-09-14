import { Token } from "moo";
import { Tokenizer } from "./create-tokenizer";

export interface NVSchemaItem {
  key: string
}

export function parse_schema_item(tokenizer: Tokenizer, latest_token: Token): NVSchemaItem {
  let l: Token | undefined = latest_token;
  
  throw new Error(`TODO: implement this`);
}
