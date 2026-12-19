//! How settings look on a terminal, in a pipe and as JSON.

use mexboard_protocol::methods::settings::SettingInfo;
use serde_json::Value;

use crate::commands::Context;
use crate::output::table::Table;

pub(super) fn print_table(settings: &[SettingInfo], context: &Context) {
    let mut table = Table::new(vec!["KEY", "VALUE", "DEFAULT", "DESCRIPTION"]);
    for setting in settings {
        table.add_row(vec![
            setting.key.clone(),
            display_value(&setting.value),
            display_value(&setting.default_value),
            setting.description.clone(),
        ]);
    }
    table.print(context.output);
}

/// Prints just the value, so `mxb settings get` works in `$(...)`.
pub(super) fn print_one(setting: &SettingInfo, context: &Context) {
    if context.output.is_json() {
        context
            .output
            .print_json("mexboard.settings.get/v1", setting);
    } else {
        println!("{}", display_value(&setting.value));
    }
}

pub(super) fn print_changed(setting: &SettingInfo, verb: &str, context: &Context) {
    if context.output.is_json() {
        context
            .output
            .print_json("mexboard.settings.set/v1", setting);
        return;
    }
    context.output.note(&format!(
        "{verb} {} to {}",
        setting.key,
        display_value(&setting.value)
    ));
    if !setting.kept_after_restart {
        context
            .output
            .note("This one goes back to its default when Mexboard restarts.");
    }
}

/// `true`, `50`, `Control+Alt+V` or `clipboard,emoji`, as a person types them.
fn display_value(value: &Value) -> String {
    match value {
        Value::String(text) => text.clone(),
        Value::Array(items) => items
            .iter()
            .map(display_value)
            .collect::<Vec<_>>()
            .join(","),
        Value::Null => "(none)".to_string(),
        other => other.to_string(),
    }
}
