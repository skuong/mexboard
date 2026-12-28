//! The parts of a deck outline that carry icons.

use serde::{Deserialize, Serialize};

/// A bullet's text, or its text with an icon in place of the dot.
#[derive(Debug, Clone, Serialize, Deserialize)]
#[cfg_attr(feature = "schema", derive(schemars::JsonSchema))]
#[cfg_attr(feature = "specta", derive(specta::Type))]
#[serde(untagged)]
pub enum OutlineBullet {
    Text(String),
    WithIcon(BulletWithIcon),
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[cfg_attr(feature = "schema", derive(schemars::JsonSchema))]
#[cfg_attr(feature = "specta", derive(specta::Type))]
#[serde(rename_all = "camelCase")]
pub struct BulletWithIcon {
    /// Such as "lucide:zap", "thesvg:github" or "library:Cat".
    pub icon: String,
    pub text: String,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[cfg_attr(feature = "schema", derive(schemars::JsonSchema))]
#[cfg_attr(feature = "specta", derive(specta::Type))]
#[serde(rename_all = "camelCase")]
pub struct OutlineCard {
    /// Such as "lucide:zap", "thesvg:github" or "library:Cat".
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub icon: Option<String>,
    /// A few words under the icon.
    pub title: String,
    /// One short sentence under the title.
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub text: Option<String>,
}

/// Excalidraw's own stroke colors.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
#[cfg_attr(feature = "schema", derive(schemars::JsonSchema))]
#[cfg_attr(feature = "specta", derive(specta::Type))]
#[serde(rename_all = "camelCase")]
pub enum IconColor {
    Black,
    Gray,
    Red,
    Pink,
    Violet,
    Blue,
    Cyan,
    Teal,
    Green,
    Orange,
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn reads_a_bullet_with_and_without_an_icon() {
        let bullets: Vec<OutlineBullet> =
            serde_json::from_str(r#"["Ship sync", {"icon": "lucide:zap", "text": "Faster"}]"#)
                .unwrap();
        assert!(matches!(&bullets[0], OutlineBullet::Text(text) if text == "Ship sync"));
        assert!(
            matches!(&bullets[1], OutlineBullet::WithIcon(bullet) if bullet.icon == "lucide:zap")
        );
    }
}
