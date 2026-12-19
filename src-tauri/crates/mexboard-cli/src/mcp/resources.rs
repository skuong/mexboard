use rmcp::model::{ReadResourceResult, Resource, ResourceContents};

/// The guide for agents, bundled so it always matches this version of mxb.
pub const AGENT_GUIDE: &str = include_str!("../../guide/agent-guide.md");
pub const GUIDE_URI: &str = "mexboard://guide";

/// The guide's first paragraph: what Mexboard, mxb and the MCP server are.
pub fn about_mexboard() -> &'static str {
    AGENT_GUIDE.split("\n\n").nth(1).unwrap_or_default()
}

pub fn list() -> Vec<Resource> {
    vec![Resource::new(GUIDE_URI, "agent-guide")
        .with_title("Mexboard agent guide")
        .with_description("What Mexboard is, what agents may do, and worked tasks")
        .with_mime_type("text/markdown")]
}

pub fn read(uri: &str) -> Option<ReadResourceResult> {
    (uri == GUIDE_URI)
        .then(|| ReadResourceResult::new(vec![ResourceContents::text(AGENT_GUIDE, GUIDE_URI)]))
}

#[cfg(test)]
mod tests {
    #[test]
    fn about_is_the_first_paragraph() {
        assert!(super::about_mexboard().starts_with("Mexboard is a clipboard manager"));
    }
}
