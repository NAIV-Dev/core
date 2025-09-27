import { naiv_parser } from "./naiv_parser";
import { top_down_parser } from "./td-parser/parser";

const code = `
enum UserType {
  Regular
  VIP 
  VVIP
}

enum UserTypex {
  Do Re Mi Fa Sol La Si 
}

table Product {
  aa User.id
  zz enum.UserType
  id bigint
  _1name varchar(500)
  price decimal(15, 2)
  user_id User.id
  created_at timestamp notnull default="NOW()"
  type enum.UserType pk inc
}

table User {
  id bigint pk inc
}
`;

// console.log(top_down_parser(code));
// console.log(naiv_parser(code));
// process.exit(0);
