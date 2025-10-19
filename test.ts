import { naiv_parse_folder, naiv_parser } from "./naiv_parser";
import fs from 'fs';
import path from 'path';

const code = `
table training {
  id bigint pk inc notnull
  id_training training.id
  z tinyint
  created_at timestamp notnull default=NOW()
}

`;

// console.log(top_down_parser(code));
// naiv_parser(code)
console.log(JSON.stringify(naiv_parser(code), null, 2));
process.exit(0);

// console.log(JSON.stringify(naiv_parse_folder('./example/sw-design', { fs, path }), null, 2));
