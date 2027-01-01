use rmcp::model::{ReadResourceResult, Resource, ResourceContents, ResourceTemplate};

pub const AGENT_GUIDE: &str = include_str!("../../guide/agent-guide.md");
pub const GUIDE_URI: &str = "mexboard://guide";

pub const DECK_OUTLINE_GUIDE: &str = include_str!("../../guide/deck-outline.md");
const DECK_OUTLINE_URI: &str = "mexboard://docs/deck-outline";

pub const SLIDE_DESIGN_GUIDE: &str = include_str!("../../guide/slide-design.md");
const SLIDE_DESIGN_URI: &str = "mexboard://docs/slide-design";

const DRAWING_URI_PREFIX: &str = "mexboard://drawings/";

pub fn about_mexboard() -> &'static str {
    AGENT_GUIDE.split("\n\n").nth(1).unwrap_or_default()
}

pub fn list() -> Vec<Resource> {
    vec![
        Resource::new(GUIDE_URI, "agent-guide")
            .with_title("Mexboard agent guide")
            .with_description("What Mexboard is, what agents may do, and worked tasks")
            .with_mime_type("text/markdown"),
        Resource::new(DECK_OUTLINE_URI, "deck-outline")
            .with_title("Deck outline format")
            .with_description("How to write the outline that apply_deck_outline lays out as slides")
            .with_mime_type("text/markdown"),
        Resource::new(SLIDE_DESIGN_URI, "slide-design")
            .with_title("Slide design guide")
            .with_description("Rules for slides that people can follow. Read it before making any")
            .with_mime_type("text/markdown"),
    ]
}

pub fn templates() -> Vec<ResourceTemplate> {
    vec![
        ResourceTemplate::new(format!("{DRAWING_URI_PREFIX}{{name}}"), "drawing")
            .with_title("A drawing's slides")
            .with_description("The same as get_drawing: slides, their text, notes and the revision")
            .with_mime_type("application/json"),
    ]
}

pub fn read_bundled(uri: &str) -> Option<ReadResourceResult> {
    let text = match uri {
        GUIDE_URI => AGENT_GUIDE,
        DECK_OUTLINE_URI => DECK_OUTLINE_GUIDE,
        SLIDE_DESIGN_URI => SLIDE_DESIGN_GUIDE,
        _ => return None,
    };
    Some(ReadResourceResult::new(vec![ResourceContents::text(
        text, uri,
    )]))
}

pub fn drawing_name(uri: &str) -> Option<String> {
    let name = uri.strip_prefix(DRAWING_URI_PREFIX)?;
    let decoded = percent_decode(name);
    (!decoded.is_empty()).then_some(decoded)
}

fn percent_decode(text: &str) -> String {
    let bytes = text.as_bytes();
    let mut decoded = Vec::with_capacity(bytes.len());
    let mut index = 0;
    while index < bytes.len() {
        let hex = bytes
            .get(index + 1..index + 3)
            .and_then(|pair| std::str::from_utf8(pair).ok());
        match (
            bytes[index],
            hex.and_then(|hex| u8::from_str_radix(hex, 16).ok()),
        ) {
            (b'%', Some(byte)) => {
                decoded.push(byte);
                index += 3;
            }
            (byte, _) => {
                decoded.push(byte);
                index += 1;
            }
        }
    }
    String::from_utf8_lossy(&decoded).into_owned()
}

#[cfg(test)]
mod tests {
    use super::*;
    use mexboard_protocol::methods::design_check::DesignRule;

    #[test]
    fn about_is_the_first_paragraph() {
        assert!(about_mexboard().starts_with("Mexboard is a clipboard manager"));
    }

    #[test]
    fn the_design_guide_explains_every_rule_the_check_reports() {
        let schema = serde_json::to_value(schemars::schema_for!(DesignRule)).unwrap();
        let rules = schema["enum"].as_array().unwrap();
        assert!(!rules.is_empty());
        for rule in rules {
            let name = format!("`{}`", rule.as_str().unwrap());
            assert!(SLIDE_DESIGN_GUIDE.contains(&name), "{name}");
        }
    }

    #[test]
    fn reads_a_drawing_name_from_its_address() {
        assert_eq!(
            drawing_name("mexboard://drawings/Q1%20roadmap").as_deref(),
            Some("Q1 roadmap")
        );
        assert_eq!(drawing_name("mexboard://drawings/"), None);
        assert_eq!(drawing_name("mexboard://guide"), None);
    }
}
