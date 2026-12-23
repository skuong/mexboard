//! Reads a page's title, description and preview image from its `<head>`:
//! Open Graph and Twitter tags first, then the plain `<title>`.

#[derive(Debug, Default, PartialEq, Eq)]
pub struct PageMeta {
    pub title: Option<String>,
    pub description: Option<String>,
    pub site_name: Option<String>,
    pub image_url: Option<String>,
}

pub fn read_page_meta(html: &str) -> PageMeta {
    let tags = meta_tags(html);
    let find = |names: &[&str]| {
        names.iter().find_map(|name| {
            tags.iter()
                .find(|(key, _)| key.eq_ignore_ascii_case(name))
                .map(|(_, content)| content.clone())
        })
    };
    PageMeta {
        title: find(&["og:title", "twitter:title"]).or_else(|| title_element(html)),
        description: find(&["og:description", "twitter:description", "description"]),
        site_name: find(&["og:site_name"]),
        image_url: find(&["og:image", "og:image:url", "twitter:image"]),
    }
}

/// Each `<meta>` tag's `property` or `name`, with its `content`.
fn meta_tags(html: &str) -> Vec<(String, String)> {
    html.match_indices("<meta")
        .filter_map(|(start, _)| {
            let tag = &html[start..start + html[start..].find('>')?];
            let key = attribute(tag, "property").or_else(|| attribute(tag, "name"))?;
            Some((key, decode_entities(&attribute(tag, "content")?)))
        })
        .collect()
}

fn attribute(tag: &str, name: &str) -> Option<String> {
    let lower = tag.to_ascii_lowercase();
    let mut search_from = 0;
    while let Some(found) = lower[search_from..].find(&format!("{name}=")) {
        let at = search_from + found;
        search_from = at + name.len() + 1;
        let is_whole_name = lower[..at].ends_with(|c: char| c.is_whitespace());
        if !is_whole_name {
            continue;
        }
        let rest = &tag[search_from..];
        let quote = rest.chars().next().filter(|c| *c == '"' || *c == '\'')?;
        let value = &rest[1..];
        return Some(value[..value.find(quote)?].trim().to_string());
    }
    None
}

fn title_element(html: &str) -> Option<String> {
    let lower = html.to_ascii_lowercase();
    let open = lower.find("<title")?;
    let start = open + lower[open..].find('>')? + 1;
    let end = start + lower[start..].find("</title>")?;
    let title = decode_entities(html[start..end].trim());
    (!title.is_empty()).then_some(title)
}

fn decode_entities(text: &str) -> String {
    text.replace("&quot;", "\"")
        .replace("&#39;", "'")
        .replace("&#x27;", "'")
        .replace("&apos;", "'")
        .replace("&lt;", "<")
        .replace("&gt;", ">")
        .replace("&amp;", "&")
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn prefers_open_graph_tags() {
        let html = r#"<head><title>Plain</title>
            <meta property="og:title" content="Rich &amp; bold">
            <meta name="description" content='Short summary'>
            <meta content="https://example.com/a.png" property="og:image"></head>"#;
        let meta = read_page_meta(html);
        assert_eq!(meta.title.as_deref(), Some("Rich & bold"));
        assert_eq!(meta.description.as_deref(), Some("Short summary"));
        assert_eq!(meta.image_url.as_deref(), Some("https://example.com/a.png"));
    }

    #[test]
    fn falls_back_to_the_title_element() {
        let meta = read_page_meta("<html><head><TITLE> Docs </TITLE></head></html>");
        assert_eq!(meta.title.as_deref(), Some("Docs"));
        assert_eq!(meta.image_url, None);
    }

    #[test]
    fn ignores_attributes_that_only_end_with_the_name() {
        let html = r#"<meta data-name="og:title" name="og:title" content="Right">"#;
        assert_eq!(read_page_meta(html).title.as_deref(), Some("Right"));
    }
}
