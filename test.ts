// import { naiv_parse_folder, naiv_parser } from "./naiv_parser";
// import fs from 'fs';
// import path from 'path';

// const code = `
// enum UserType {
//   Regular
//   VIPs
//   VVIP
// }

// table User {
//   id bigint pk inc notnull
//   fullname varchar(500) notnull
//   address text
//   email varchar(200) unique notnull
//   password varchar(200) notnull
//   type enum.UserType default=VIP
//   level varchar(100) default="beginner"
//   created_at timestamp default="NOW()"
// }

// table Product {
//   id bigint pk inc notnull
//   name varchar(500) notnull
//   price decimal(15, 2) notnull default=7000
//   created_at timestamp default="NOW()"
// }

// table ProductCart {
//   id_user User.id ck notnull
//   id_product Product.id ck notnull
// }

// schema LoginResponse {
//   user table.User required
//   token string required
// }

// schema ProductPayload {
//   name string required
//   list_variant array {
//     label string required
//     price number required
//   } required
// }

// api post /login {
//   description login with email and password
//   body {
//     email string required
//     password string required
//   }
//   return schema.LoginResponse required
// }

// api get /product {
//   description get user product
//   headers {
//     authorization string required
//   }
//   return array table.Product required
// }

// api get /ask-llm {
//   description ask llm and the API will return stream data
//   headers {
//     authorization string required
//   }
//   query {
//     prompt string required
//   }
//   return stream of string
// }
// `;

// // console.log(top_down_parser(code));
// console.log(JSON.stringify(naiv_parser(code), null, 2));
// process.exit(0);

// // console.log(JSON.stringify(naiv_parse_folder('./example/sw-design', { fs, path }), null, 2));
