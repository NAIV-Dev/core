import path from "path";
import fs from 'fs';
import { cwd } from "process";
import { Token } from 'moo';
import { AST_Enum, parse_enum } from "./parse_enum";
import { AST_Table, parse_table } from "./parse_table";
import { Tokenizer } from "./create-tokenizer";
import { AST_Schema, parse_schema } from "./parse_schema";
import { AST_API, parse_api } from "./parse_api";
import { AST_Flow, parse_flow } from "./parse_flow";
import { AST_Cron, parse_cron } from "./parse_cron";
import { AST_Trigger, parse_trigger } from "./parse_trigger";

export interface AST_Result {
  list_enum: AST_Enum[]
  list_table: AST_Table[]
  list_schema: AST_Schema[]
  list_api: AST_API[]
  list_flow: AST_Flow[]
  list_cron: AST_Cron[]
  list_trigger: AST_Trigger[]
}

export function top_down_parser(code: string, filename?: string): AST_Result {
  let result: AST_Result = {
    list_enum: [],
    list_table: [],
    list_schema: [],
    list_api: [],
    list_flow: [],
    list_cron: [],
    list_trigger: [],
  };
  const comments_free_code = code.split('\n').map(line => line.replace(/^[\s\t]*\/\/.*$/, '')).join('\n');
  let tokenizer: Tokenizer = new Tokenizer(comments_free_code);

  let l: Token | undefined;
  while (l = tokenizer.next()) {
    if (l.type === 'whitespace' || l.type === 'newline') {
      continue;
    }
    if (l.type === 'variable') {
      switch (l.value) {
        case 'enum':
          result.list_enum.push(parse_enum(tokenizer, l, { filename }));
          break;
        case 'table':
          result.list_table.push(parse_table(tokenizer, l, { parse_table_field_config: { parse_table_field_type_config: { filename } } }));
          break;
        case 'schema':
          result.list_schema.push(parse_schema(tokenizer, l, { parse_schema_data_config: { parse_schema_item_config: { filename } } }));
          break;
        case 'api':
          result.list_api.push(parse_api(tokenizer, l, { parse_api_data_config: { filename } }));
          break;
        case 'flow':
          result.list_flow.push(parse_flow(tokenizer, l, { parse_flow_data_config: { parse_flow_data_item_config: { filename } } }));
          break;
        case 'cron':
          result.list_cron.push(parse_cron(tokenizer, l, { filename }));
          break;
        case 'trigger':
          result.list_trigger.push(parse_trigger(tokenizer, l, { filename }));
          break;
        case 'blueprint':
          break;
      }
      continue;
    }
    throw new Error(`${l.line},${l.col}: Unexpected token ${l.type} with value: "${l.value}"`);
  }

  return result;
}

function main(filename: string) {
  console.log('------- start --------');
  if (!fs.existsSync(filename)) {
    throw new Error(`file ${filename} doesnt exist`);
  }
  const code = fs.readFileSync(filename, 'utf-8');

  console.time('parsing');
  top_down_parser(code);
  // console.log(JSON.stringify(top_down_parser(code), null, 2));
  console.timeEnd('parsing');
  console.log('------- finish --------');
}

// let filename = process.argv[2];
// if (filename) {
//   main(path.resolve(cwd(), filename));
// }
