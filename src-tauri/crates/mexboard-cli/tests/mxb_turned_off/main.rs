#![cfg(unix)]

mod computer;
#[path = "../fake_apps/turned_off_app.rs"]
mod turned_off_app;

use std::process::Output;

use serde_json::Value;

use computer::Computer;
use turned_off_app::TurnedOffApp;

const TURNED_OFF_EXIT_CODE: i32 = 7;
const APP_NOT_RUNNING_EXIT_CODE: i32 = 4;

fn printed(output: &Output) -> String {
    String::from_utf8(output.stdout.clone()).unwrap()
}

fn complaint(output: &Output) -> String {
    String::from_utf8(output.stderr.clone()).unwrap()
}

#[test]
fn every_command_that_uses_the_app_says_that_mxb_is_off_and_where_to_turn_it_on() {
    let app = TurnedOffApp::start("commands");
    let computer = Computer::with_mexboard_running("commands", &app.socket);
    for command in [
        vec!["status"],
        vec!["clip", "list"],
        vec!["clip", "clear", "--yes"],
        vec!["settings", "set", "mxbAllowed", "true"],
        vec!["drawing", "list"],
        vec!["pause"],
        vec!["paste-next"],
        vec!["show"],
        vec!["logs"],
    ] {
        let output = computer.mxb(&command);
        assert_eq!(
            output.status.code(),
            Some(TURNED_OFF_EXIT_CODE),
            "{command:?}"
        );
        assert_eq!(printed(&output), "", "{command:?}");
        assert!(complaint(&output).contains("mxb is turned off"));
        assert!(complaint(&output).contains("\"Allow the mxb command\" in Mexboard's Settings"));
    }
}

#[test]
fn scripts_get_the_refusal_as_json() {
    let app = TurnedOffApp::start("json");
    let computer = Computer::with_mexboard_running("json", &app.socket);
    let output = computer.mxb(&["clip", "list", "--json"]);
    let refusal: Value = serde_json::from_str(&complaint(&output)).unwrap();
    assert_eq!(refusal["error"]["code"], "MXB_TURNED_OFF");
    assert_eq!(
        refusal["error"]["docs"],
        "https://mexboard.com/docs/errors#mxb-turned-off"
    );
}

#[test]
fn help_guides_and_versions_still_work() {
    let app = TurnedOffApp::start("help");
    let computer = Computer::with_mexboard_running("help", &app.socket);
    for command in [
        vec!["--help"],
        vec!["clip", "list", "--help"],
        vec!["--version"],
        vec!["version"],
        vec!["agent", "guide"],
        vec!["completions", "bash"],
        vec!["mcp", "install", "--client", "claude-code"],
    ] {
        let output = computer.mxb(&command);
        assert!(output.status.success(), "{command:?}");
        assert_ne!(printed(&output), "", "{command:?}");
    }
}

#[test]
fn doctor_says_that_mxb_is_off_and_how_to_fix_it() {
    let app = TurnedOffApp::start("doctor");
    let computer = Computer::with_mexboard_running("doctor", &app.socket);
    let output = computer.mxb(&["doctor", "--json"]);
    assert_eq!(output.status.code(), Some(1));
    let report: Value = serde_json::from_str(&printed(&output)).unwrap();
    assert_eq!(report["checks"][0]["status"], "pass");
    assert_eq!(report["checks"][1]["id"], "mxb.allowed");
    assert_eq!(report["checks"][1]["status"], "fail");
    assert!(report["checks"][1]["fix"]
        .as_str()
        .unwrap()
        .contains("Allow the mxb command"));
}

#[test]
fn a_closed_mexboard_is_not_started_only_to_refuse() {
    let computer = Computer::with_mexboard_closed("closed-off");
    for settings in [r#"{ "theme": "dark" }"#, r#"{ "mxbAllowed": false }"#] {
        computer.save_settings(settings);
        for command in [vec!["clip", "list"], vec!["logs"]] {
            let output = computer.mxb(&command);
            assert_eq!(
                output.status.code(),
                Some(TURNED_OFF_EXIT_CODE),
                "{command:?}"
            );
        }
    }
}

#[test]
fn a_closed_mexboard_is_started_once_mxb_is_allowed_or_when_nothing_is_saved_yet() {
    let computer = Computer::with_mexboard_closed("closed-on");
    let tries_to_start = |output: Output| {
        assert_eq!(output.status.code(), Some(APP_NOT_RUNNING_EXIT_CODE));
        assert!(complaint(&output).contains("couldn't start"));
    };
    tries_to_start(computer.mxb(&["clip", "list"]));
    computer.save_settings(r#"{ "mxbAllowed": true }"#);
    tries_to_start(computer.mxb(&["clip", "list"]));
}
