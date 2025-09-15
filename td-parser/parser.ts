import path from "path";
import fs from 'fs';
import { cwd } from "process";
import { Token } from 'moo';
import { NVEnum, parse_enum } from "./parse_enum";
import { NVTable, parse_table } from "./parse_table";
import { Tokenizer } from "./create-tokenizer";
import { NVSchema, parse_schema } from "./parse_schema";
import { NVAPI, parse_api } from "./parse_api";
import { NVFlow, parse_flow } from "./parse_flow";

interface Result {
  list_enum: NVEnum[]
  list_table: NVTable[]
  list_schema: NVSchema[]
  list_api: NVAPI[]
  list_flow: NVFlow[]
}

function main(filename: string) {
  console.log('------- start --------');
  if (!fs.existsSync(filename)) {
    throw new Error(`file ${filename} doesnt exist`);
  }
  const code = fs.readFileSync(filename, 'utf-8');
  let result: Result = {
    list_enum: [],
    list_table: [],
    list_schema: [],
    list_api: [],
    list_flow: []
  };
  let tokenizer: Tokenizer = new Tokenizer(code);
  
  let l: Token | undefined;
  while (l = tokenizer.next()) {
    if (l.type === 'whitespace' || l.type === 'newline') {
      continue;
    }
    if (l.type === 'variable') {
      switch (l.value) {
        case 'enum':
          result.list_enum.push(parse_enum(tokenizer, l));
          break;
        case 'table':
          result.list_table.push(parse_table(tokenizer, l));
          break;
        case 'schema':
          result.list_schema.push(parse_schema(tokenizer, l));
          break;
        case 'api':
          result.list_api.push(parse_api(tokenizer, l));
          break;
        case 'flow':
          result.list_flow.push(parse_flow(tokenizer, l));
          break;
        case 'cron':
          break;
        case 'trigger':
          break;
        case 'blueprint':
          break;
      }
      continue;
    }
    throw new Error(`${l.line},${l.col}: Unexpected token ${l.type} with value: "${l.value}"`);
  }

  console.log(JSON.stringify(result, null, 2));
  console.log('------- finish --------');
}

let filename = process.argv[2];
if (filename) {
  main(path.resolve(cwd(), filename));
}
