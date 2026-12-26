#![cfg(unix)]

mod agent;
mod fake_app;

use mexboard_protocol::methods::app::HelloParams;
use mexboard_protocol::methods::saving::SavingChange;
use serde_json::{json, Value};

use agent::Agent;
use fake_app::FakeApp;

fn name_the_app_hears(app: &FakeApp) -> String {
    let hello = app.requests.recv().unwrap();
    serde_json::from_value::<HelloParams>(hello.params)
        .unwrap()
        .client
}

#[test]
fn names_an_agent_that_introduces_itself_once() {
    let app = FakeApp::start("handshake");
    Agent::with_handshake(&app.socket).call_tool("get_status", json!({}));
    assert!(name_the_app_hears(&app).starts_with("claude-code (mxb mcp"));
}

#[test]
fn names_an_agent_that_introduces_itself_in_every_request() {
    let app = FakeApp::start("no-handshake");
    Agent::without_handshake(&app.socket).call_tool("get_status", json!({}));
    assert!(name_the_app_hears(&app).starts_with("claude-code (mxb mcp"));
}

fn saving_change_from(tool: &str, arguments: Value) -> SavingChange {
    let app = FakeApp::start(tool);
    let answer = Agent::with_handshake(&app.socket).call_tool(tool, arguments);
    assert!(answer["result"]["structuredContent"]["saving"].is_object());
    let request = app.requests.iter().nth(1).unwrap();
    serde_json::from_value(request.params).unwrap()
}

#[test]
fn pauses_saving_for_some_minutes_or_until_resumed() {
    assert!(matches!(
        saving_change_from("pause_saving", json!({ "minutes": 15 })),
        SavingChange::PauseFor { minutes: 15 }
    ));
    assert!(matches!(
        saving_change_from("resume_saving", json!({})),
        SavingChange::Resume
    ));
    assert!(matches!(
        saving_change_from("skip_next_copy", json!({})),
        SavingChange::SkipNextCopy
    ));
}
