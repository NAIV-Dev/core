# NAIV Language Specification

## Phase 1

### Enum

```
enum UserType {
  Regular
  VIP
  VVIP
}
```

### Table

```
table User {
  id bigint pk inc notnull
  fullname varchar(500) notnull
  address text
  email varchar(200) unique notnull
  password varchar(200) notnull
  type enum.UserType default=VIP
  level varchar(100) default="beginner"
  created_at timestamp default="NOW()"
}

table Product {
  id bigint pk inc notnull
  name varchar(500) notnull
  price decimal(15, 2) notnull default=7000
  created_at timestamp default="NOW()"
}

table ProductCart {
  id_user User.id ck notnull
  id_product Product.id ck notnull
}
```

#### Supported data type
`bigint`, `int8`, `bigserial`, `serial8`, `boolean`, `bool`, `box`, `bytea`, `cidr`, `circle`, `date`, `float`, `float8`, `inet`, `integer`, `int`, `int4`, `json`, `jsonb`, `line`, `lseg`, `macaddr`, `macaddr8`, `money`, `path`, `pg_lsn`, `pg_snapshot`, `point`, `polygon`, `real`, `float4`, `smallint`, `int2`, `smallserial`, `serial2`, `serial`, `serial4`, `text`, `timetz`, `timestamptz`, `tsquery`, `tsvector`, `txid_snapshot`, `uuid`, `xml`, `bit`, `varbit`, `char`, `varchar`, `numeric`, `decimal`, `time`, `timestamp`.

#### Supported data type (with parameters)

| Variable | Parameter |
| -------- | --------- |
| bit | (n) |
| varbit | (n) |
| char | (n) |
| varchar | (n) |
| time | (p) |
| timestamp | (p) |
| numeric | (p, s) |
| decimal | (p, s) |

### Schema

```
schema LoginResponse {
  user table.User required
  token string required
}

schema ProductPayload {
  name string required
  list_variant array {
    label string required
    price number required
  } required
}
```

### API

```
api post /login {
  alias loginAPI
  description login with email and password
  body {
    email string required
    password string required
  }
  return schema.LoginResponse required
}

api get /product {
  description get user product
  headers {
    authorization string required
  }
  return array table.Product required
}

api get /ask-llm {
  description ask llm and the API will return stream data
  headers {
    authorization string required
  }
  query {
    prompt string required
  }
  return stream of string
}
```

### Flow

```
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
```

## Phase 2

### Cron Job

```
cron [5 4 * * *] generate summary data {
  generate summary data for executive dashboard
}
```

### Trigger (insert/update/delete on table, call on api)

```
trigger on insert table User {
  initialize empty summary data for newly created User
}
trigger on call api post /checkout {
  add analytics data for product checkout
}
trigger on insert any table {
  add log insert table row
}
trigger on call any api {
  add log api
}
```

### Blueprint (Experimental)

```
blueprint Accounting Module {
  implement connector blueprint POS Mini Conx
  use connector blueprint Executive Dashboard
  implement connector blueprint https://naiv.dev/connectors/POS+Mini+Conx.naiv
  use connector blueprint https://naiv.dev/connectors/Executive+Dashboard.naiv

  table User {
    id bigint pk inc notnull
    fullname varchar(500) notnull
    address text
    email varchar(200) unique notnull
    password varchar(200) notnull
    type enum.UserType default=VIP
    level varchar(100) default="beginner"
    created_at timestamp default="NOW()"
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
  schema LoginResponse {
    user table.User required
    token string required
  }
  cron [5 4 * * *] generate summary data {
    generate summary data for executive dashboard
  }
  trigger on insert table User {
    initialize empty summary data for newly created User
  }
}

blueprint POS Mini Conx {
  // ...
}

blueprint Executive Dashboard {
  // ...
}
```
