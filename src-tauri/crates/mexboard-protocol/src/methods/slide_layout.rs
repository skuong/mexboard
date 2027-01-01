use schemars::JsonSchema;
use serde::{Deserialize, Serialize};

#[derive(Debug, Clone, Copy, PartialEq, Eq, JsonSchema, Serialize, Deserialize)]
#[cfg_attr(feature = "specta", derive(specta::Type))]
#[serde(rename_all = "camelCase")]
pub enum SlideLayout {
    Title,
    #[schemars(description = "A title that starts a part of the talk, with an optional subtitle.")]
    Section,
    Bullets,
    Cards,
    Diagram,
    Chart,
    Number,
    Compare,
    Steps,
    Picture,
    #[schemars(description = "Only the shapes you place, under the title.")]
    Free,
}

#[derive(Debug, Clone, Copy, PartialEq, Eq, JsonSchema, Serialize, Deserialize)]
#[cfg_attr(feature = "specta", derive(specta::Type))]
#[serde(rename_all = "camelCase")]
pub enum BulletBuild {
    AllAtOnce,
    #[schemars(
        description = "Each bullet, card, bar, line, side, step or label appears on its own click."
    )]
    EachBullet,
}
