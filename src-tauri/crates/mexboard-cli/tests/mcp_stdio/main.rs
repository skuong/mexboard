#![cfg(unix)]

mod agent;
mod fake_app;

use mexboard_protocol::methods::app::HelloParams;
use serde_json::json;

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
