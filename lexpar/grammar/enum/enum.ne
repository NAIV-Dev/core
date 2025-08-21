@{%
  const moo = require('../../lexer/moo');
  const lexer = moo.compile(require('../../lexer/lexer.js'));
%}

@lexer lexer

enum -> "enum" %whitespace %variable %whitespace:* %lbrack enum_item:* (%whitespace | %newline) %rbrack {% ([_0, _1, enum_name, _3, _4, items]) => ({ name: enum_name, items: items }) %}
enum_item -> %whitespace:* %newline %whitespace %variable {% ([_0, _1, _2, enum_name]) => enum_name %}
