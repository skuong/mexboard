use mexboard_protocol::Method;
use rmcp::service::RequestContext;
use rmcp::RoleServer;

use crate::args::GlobalOptions;
use crate::connection::{AppConnection, Client, WhenNotRunning};
use crate::error::CliError;

/// Calls one app method as an agent named after the MCP client, such as
/// "claude-code". The app's answer, or its error as text the agent can act on.
pub async fn call<M>(
    options: &GlobalOptions,
    context: &RequestContext<RoleServer>,
    params: M::Params,
) -> Result<M::Output, String>
where
    M: Method,
    M::Params: Send + 'static,
    M::Output: Send + 'static,
{
    let client = Client::agent(&agent_name(context));
    let options = options.clone();
    tokio::task::spawn_blocking(move || {
        AppConnection::open_as(&options, WhenNotRunning::StartIt, &client)?.call::<M>(&params)
    })
    .await
    .map_err(|error| format!("INTERNAL: The call to Mexboard stopped: {error}"))?
    .map_err(|error| describe(&error))
}

fn agent_name(context: &RequestContext<RoleServer>) -> String {
    context
        .client_info()
        .map_or_else(|| "An agent".to_string(), |client| client.name)
}

/// Such as "AGENTS_TURNED_OFF: Agents can't use Mexboard right now. Turn on …"
pub fn describe(error: &CliError) -> String {
    let code = serde_json::to_value(error.code)
        .ok()
        .and_then(|value| value.as_str().map(String::from))
        .unwrap_or_default();
    let mut text = format!("{code}: {}", error.message);
    if let Some(hint) = &error.hint {
        text.push(' ');
        text.push_str(hint);
    }
    text.push_str(&format!(" Docs: {}", error.code.docs_url()));
    text
}
