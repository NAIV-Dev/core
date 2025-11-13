import { naiv_parse_folder, naiv_parser } from "./naiv_parser";
import fs from 'fs';
import path from 'path';

const code = `

// get data
api get /admin {
  description mengambil daftar seluruh admin
  headers {
    authorization string required
  }
  query {
    limit number
    offset number
    q string
  }

  return {
    total number required
    data array string required
  } required
}
api get /admin/:id {
  description mengambil detail admin berdasarkan id
  headers {
    authorization string required
  }
  path {
    id number required
  }

  return string required
}
api post /admin {
  description membuat admin baru
  headers {
    authorization string required
  }
  body {
    id_role number
    name string required
    email string required
    password string required
  }
  return string required
}
api put /admin/:id {
  description mengubah data admin berdasarkan id
  headers {
    authorization string required
  }
  path {
    id number required
  }
  body {
    id_role number
    name string 
    email string 
    password string 
  }
  return string required
}
api delete /admin/:id {
  description menghapus admin berdasarkan id
  headers {
    authorization string required
  }
  path {
    id number required
  }

  return boolean required
}
`;

// console.log(top_down_parser(code));
// naiv_parser(code)
console.log(JSON.stringify(naiv_parser(code), null, 2));
process.exit(0);

// console.log(JSON.stringify(naiv_parse_folder('./example/sw-design', { fs, path }), null, 2));
