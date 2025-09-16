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
  aa time(0)
  zz enum.UserType
  id bigint
  _1name varchar(500)
  price decimal(15, 2)
  user_id User.id
  created_at timestamp notnull default="NOW()"
  type enum.UserType pk inc
}

table Producst {
  id bigint pk inc
}

schema ZZZ {
  name string required
  data number
  list_foo array string required
  mat array array number
  foo schema.Foo required
  list_user array table.User

  zzz array array array {
    label string required
    price number required
    yyy {
      label string required
      price number required
    }
  } required
}

api post /login {
  alias loginAPI
  description login with email and password
  body {
    email string required
    password string required
  }
  return schema.LoginResponse required
}

flow LoginPage {
  1 io pengguna memasukan email dan password
  2 process hit api post /login
  condition login berhasil?
  yes {
    process masuk ke halaman /dashboard
  }
  no {
    process tampilkan pesan error
    condition ulang login?
    yes {
      goto 1
    }
  }
}

cron [5 4 * * *] generate summary data {
  generate summary data for executive dashboard
}

trigger on insert table User {
  initialize empty summary data for newly created User
}
`;

// console.log(top_down_parser(code));
console.log(naiv_parser(code));
process.exit(0);
