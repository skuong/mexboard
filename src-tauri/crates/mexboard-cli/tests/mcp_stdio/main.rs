#![cfg(unix)]

mod agent;
mod fake_app;
#[path = "../fake_apps/turned_off_app.rs"]
mod turned_off_app;

use mexboard_protocol::methods::app::HelloParams;
use mexboard_protocol::methods::saving::SavingChange;
use serde_json::{json, Value};

use agent::Agent;
use fake_app::{FakeApp, PERSONS_SLIDE_RULES};
use turned_off_app::TurnedOffApp;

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

fn method_called_by(tool: &str, arguments: Value) -> String {
    let app = FakeApp::start(tool);
    Agent::with_handshake(&app.socket).call_tool(tool, arguments);
    app.requests.iter().nth(1).unwrap().method
}

#[test]
fn asks_the_app_for_icons_and_libraries() {
    let calls = [
        ("find_icons", json!({ "queries": ["speed"] }), "icon.find"),
        ("find_libraries", json!({ "query": "aws" }), "library.find"),
        ("add_library", json!({ "library": "Arrows" }), "library.add"),
        ("list_library_items", json!({}), "library.list"),
        ("render_library_items", json!({}), "library.render"),
    ];
    for (tool, arguments, method) in calls {
        assert_eq!(method_called_by(tool, arguments), method);
    }
}

#[test]
fn gives_the_persons_slide_rules_together_with_the_design_guide() {
    let app = FakeApp::start("slide-guide");
    let answer = Agent::with_handshake(&app.socket).call_tool("get_slide_guide", json!({}));
    let guide = &answer["result"]["structuredContent"];
    assert_eq!(guide["personsRules"], PERSONS_SLIDE_RULES);
    assert!(guide["guide"]
        .as_str()
        .unwrap()
        .starts_with("# Slide design guide"));
}

#[test]
fn while_mxb_is_off_agents_see_the_tools_but_every_call_is_refused() {
    let app = TurnedOffApp::start("mcp");
    let mut agent = Agent::with_handshake(&app.socket);
    assert!(agent.list_tools().len() > 20);
    for tool in ["get_status", "list_clips", "get_slide_guide"] {
        let answer = agent.call_tool(tool, json!({}));
        let refusal = answer["result"]["content"][0]["text"].as_str().unwrap();
        assert_eq!(answer["result"]["isError"], true, "{tool}");
        assert!(
            refusal.starts_with("MXB_TURNED_OFF: mxb is turned off"),
            "{tool}"
        );
    }
}
