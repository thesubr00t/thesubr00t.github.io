# Rouge 4 reads a method named like a keyword with a question mark, such as next?,
# as the keyword followed by "?". Rouge 5 fixes this, but Jekyll 4.4 still requires
# Rouge 4. Until Jekyll allows Rouge 5, this reads the whole name as a method name
# instead. Remove this file once the site runs on Rouge 5.
require "rouge"

if Gem::Version.new(Rouge.version) < Gem::Version.new("5.0")
  Rouge::Lexers::Ruby.prepend(:root) do
    keywords = %w(
      alias begin BEGIN break case defined\? do else elsif end
      END ensure for if in next redo rescue raise retry return super then
      undef unless until when while yield
    ).reject { |k| k.end_with?("?") }
    rule %r/(?:#{keywords.join('|')})\?(?![=?])/, Rouge::Token::Tokens::Name
  end
end
