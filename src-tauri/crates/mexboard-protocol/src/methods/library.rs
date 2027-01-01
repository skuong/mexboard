use schemars::JsonSchema;
use serde::{Deserialize, Serialize};

use super::library_items::LibraryItemView;
use super::Method;

pub struct FindLibraries;

impl Method for FindLibraries {
    const NAME: &'static str = "library.find";
    type Params = FindLibrariesParams;
    type Output = FoundLibraries;
}

#[derive(Debug, Clone, JsonSchema, Serialize, Deserialize)]
#[cfg_attr(feature = "specta", derive(specta::Type))]
#[serde(rename_all = "camelCase")]
pub struct FindLibrariesParams {
    #[schemars(
        description = "A few words about the shapes you need, such as \"aws architecture\" or \"stick figures\"."
    )]
    pub query: String,
    #[schemars(description = "The most libraries to return, 1 to 20. Default 5.")]
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub limit: Option<u32>,
}

#[derive(Debug, Clone, JsonSchema, Serialize, Deserialize)]
#[cfg_attr(feature = "specta", derive(specta::Type))]
#[serde(rename_all = "camelCase")]
pub struct FoundLibraries {
    #[schemars(description = "Best match first.")]
    pub libraries: Vec<PublicLibrary>,
}

#[derive(Debug, Clone, JsonSchema, Serialize, Deserialize)]
#[cfg_attr(feature = "specta", derive(specta::Type))]
#[serde(rename_all = "camelCase")]
pub struct PublicLibrary {
    #[schemars(
        description = "What to pass to add_library, such as `youritjang/software-architecture.excalidrawlib`."
    )]
    pub source: String,
    pub name: String,
    pub description: String,
    pub authors: Vec<String>,
    #[schemars(description = "Some of its items' names. Older libraries don't name their items.")]
    #[serde(default, skip_serializing_if = "Vec::is_empty")]
    pub item_names: Vec<String>,
    pub named_items: u32,
}

pub struct AddLibrary;

impl Method for AddLibrary {
    const NAME: &'static str = "library.add";
    type Params = AddLibraryParams;
    type Output = AddedLibrary;
}

#[derive(Debug, Clone, JsonSchema, Serialize, Deserialize)]
#[cfg_attr(feature = "specta", derive(specta::Type))]
#[serde(rename_all = "camelCase")]
pub struct AddLibraryParams {
    #[schemars(description = "A library's source from find_libraries, or its exact name.")]
    pub library: String,
}

#[derive(Debug, Clone, JsonSchema, Serialize, Deserialize)]
#[cfg_attr(feature = "specta", derive(specta::Type))]
#[serde(rename_all = "camelCase")]
pub struct AddedLibrary {
    pub name: String,
    pub source: String,
    pub added: u32,
    #[schemars(description = "The first 30 new items, ready to use in an outline.")]
    pub added_items: Vec<LibraryItemView>,
    pub already_there: u32,
}
