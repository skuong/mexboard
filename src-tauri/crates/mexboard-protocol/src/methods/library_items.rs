//! The items in the person's Excalidraw library, as text and as a picture.

use serde::{Deserialize, Serialize};

use super::Method;

pub struct ListLibraryItems;

impl Method for ListLibraryItems {
    const NAME: &'static str = "library.list";
    type Params = ListLibraryItemsParams;
    type Output = LibraryItemList;
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[cfg_attr(feature = "schema", derive(schemars::JsonSchema))]
#[cfg_attr(feature = "specta", derive(specta::Type))]
#[serde(rename_all = "camelCase")]
pub struct ListLibraryItemsParams {
    /// Only items whose name or text has these words.
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub search: Option<String>,
    /// How many items to return, 1 to 200. Default 50.
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub limit: Option<u32>,
    /// How many items to skip, for the next page.
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub offset: Option<u32>,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[cfg_attr(feature = "schema", derive(schemars::JsonSchema))]
#[cfg_attr(feature = "specta", derive(specta::Type))]
#[serde(rename_all = "camelCase")]
pub struct LibraryItemList {
    pub items: Vec<LibraryItemView>,
    /// How many items match in all.
    pub total: u32,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[cfg_attr(feature = "schema", derive(schemars::JsonSchema))]
#[cfg_attr(feature = "specta", derive(specta::Type))]
#[serde(rename_all = "camelCase")]
pub struct LibraryItemView {
    /// The name to use, such as `library:Cat`. An item without a name, or with
    /// the same name as another item, has its id here instead.
    pub icon: String,
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub name: Option<String>,
    /// The words drawn in it.
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub text: Option<String>,
    pub width: u32,
    pub height: u32,
}

pub struct RenderLibraryItems;

impl Method for RenderLibraryItems {
    const NAME: &'static str = "library.render";
    type Params = RenderLibraryItemsParams;
    type Output = RenderedLibraryItems;
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[cfg_attr(feature = "schema", derive(schemars::JsonSchema))]
#[cfg_attr(feature = "specta", derive(specta::Type))]
#[serde(rename_all = "camelCase")]
pub struct RenderLibraryItemsParams {
    /// The items to show, such as ["library:Cat"]. Left out, the ones
    /// `search` and `offset` pick.
    #[serde(default, skip_serializing_if = "Vec::is_empty")]
    pub items: Vec<String>,
    /// Only items whose name or text has these words.
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub search: Option<String>,
    /// How many items to skip, for the next picture.
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub offset: Option<u32>,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[cfg_attr(feature = "schema", derive(schemars::JsonSchema))]
#[cfg_attr(feature = "specta", derive(specta::Type))]
#[serde(rename_all = "camelCase")]
pub struct RenderedLibraryItems {
    /// A PNG image, base64-encoded. Each item has its number under it.
    pub png_base64: String,
    pub width: u32,
    pub height: u32,
    /// The items in the picture; the first one is number 1.
    pub items: Vec<LibraryItemView>,
    /// How many items match in all. A picture holds up to 24.
    pub total: u32,
}
