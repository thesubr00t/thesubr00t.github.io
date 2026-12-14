# Links to other sites open in a new tab, on every page and post, including links
# written in Markdown. Each one gets target="_blank" and rel="noopener", and a hidden
# "(opens in a new tab)" for screen readers, so the new tab is never a surprise.
# Links to this site, page anchors and mailto: links are left as they are.
module ExternalLinks
  LINK = /<a\s(?<attrs>[^>]*?)>(?<text>.*?)<\/a>/m
  NOTICE = '<span class="sr-only"> (opens in a new tab)</span>'

  def self.external?(href, site_host)
    uri = URI.parse(href)
    %w[http https].include?(uri.scheme) && uri.host != site_host
  rescue URI::InvalidURIError
    false
  end

  def self.process(html, site_host)
    html.gsub(LINK) do
      # Kept first: the href lookup below is a match of its own and replaces $~
      link, attrs, text = $~[0], $~[:attrs], $~[:text]
      href = attrs[/\bhref="([^"]*)"/, 1]
      next link if href.nil? || attrs.include?("target=") || !external?(href, site_host)

      %(<a #{attrs} target="_blank" rel="noopener">#{text}#{NOTICE}</a>)
    end
  end
end

Jekyll::Hooks.register [:pages, :documents], :post_render do |item|
  next unless item.output_ext == ".html"

  site_host = URI.parse(item.site.config["url"].to_s).host
  item.output = ExternalLinks.process(item.output, site_host)
end
