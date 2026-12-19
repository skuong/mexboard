//! `mxb settings`: read and change settings through the app's registry.

use clap::Subcommand;
use mexboard_protocol::methods::settings::{
    GetSetting, ListSettings, ResetSetting, SetSetting, SetSettingParams, SettingKeyParams,
};
use mexboard_protocol::methods::Empty;
use serde_json::Value;

use super::Context;
use crate::error::CliResult;

mod print;

use self::print::{print_changed, print_one, print_table};

#[derive(Debug, Subcommand)]
pub enum SettingsCommand {
    /// Every setting with its value
    #[command(visible_alias = "ls")]
    List,
    /// One setting's value
    Get { key: String },
    /// Change a setting, such as: mxb settings set clipboard.perPage 50
    Set { key: String, value: String },
    /// Put a setting back to its default
    Reset { key: String },
}

pub fn run(command: SettingsCommand, context: &Context) -> CliResult<()> {
    let mut connection = context.connect()?;
    match command {
        SettingsCommand::List => {
            let list = connection.call::<ListSettings>(&Empty::default())?;
            if context.output.is_json() {
                context
                    .output
                    .print_json("mexboard.settings.list/v1", &list);
            } else {
                print_table(&list.settings, context);
            }
        }
        SettingsCommand::Get { key } => {
            let setting = connection.call::<GetSetting>(&SettingKeyParams { key })?;
            print_one(&setting, context);
        }
        SettingsCommand::Set { key, value } => {
            let params = SetSettingParams {
                key,
                value: Value::String(value),
            };
            let setting = connection.call::<SetSetting>(&params)?;
            print_changed(&setting, "Set", context);
        }
        SettingsCommand::Reset { key } => {
            let setting = connection.call::<ResetSetting>(&SettingKeyParams { key })?;
            print_changed(&setting, "Reset", context);
        }
    }
    Ok(())
}
