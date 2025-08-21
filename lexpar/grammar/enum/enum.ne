@{%
  const moo = require('../../lexer/moo');
  const lexer = moo.compile(require('../../lexer/lexer.js'));
%}

@lexer lexer

enum -> "enum" %whitespace %variable %whitespace:* %lbrack enum_item:* (%whitespace | %newline) %rbrack
enum_item -> %whitespace:* %newline %whitespace %variable
