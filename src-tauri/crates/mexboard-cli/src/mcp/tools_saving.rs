use mexboard_protocol::methods::saving::{ChangeSaving, SavingChange, SavingStatus};
use rmcp::handler::server::wrapper::Parameters;
use rmcp::service::RequestContext;
use rmcp::{tool, tool_router, Json, RoleServer};
use schemars::JsonSchema;
use serde::Serialize;

use super::app_call::call;
use super::params::PauseSavingInput;
use super::server::MexboardServer;

/// An object around the status, because MCP clients expect objects as answers.
#[derive(Debug, Serialize, JsonSchema)]
struct ChangedSaving {
    saving: SavingStatus,
}

#[tool_router(router = saving_tools, vis = "pub(super)")]
impl MexboardServer {
    #[tool(
        description = "Stops saving new copies to the history, for some minutes or until \
            resume_saving. Copies made meanwhile are never saved, so pause only when the \
            person asks, and tell them when saving starts again.",
        annotations(
            read_only_hint = false,
            destructive_hint = false,
            open_world_hint = false
        )
    )]
    async fn pause_saving(
        &self,
        context: RequestContext<RoleServer>,
        Parameters(input): Parameters<PauseSavingInput>,
    ) -> Result<Json<ChangedSaving>, String> {
        let change = match input.minutes {
            Some(minutes) => SavingChange::PauseFor {
                minutes: minutes.get(),
            },
            None => SavingChange::PauseUntilResumed,
        };
        self.change_saving(&context, change).await
    }

    #[tool(
        description = "Saves new copies to the history again. The person may have paused \
            around something private, so end a pause you didn't start only when they ask.",
        annotations(
            read_only_hint = false,
            destructive_hint = false,
            idempotent_hint = true,
            open_world_hint = false
        )
    )]
    async fn resume_saving(
        &self,
        context: RequestContext<RoleServer>,
    ) -> Result<Json<ChangedSaving>, String> {
        self.change_saving(&context, SavingChange::Resume).await
    }

    #[tool(
        description = "Leaves the next new copy out of the history, such as a password the \
            person is about to copy, then saves again.",
        annotations(
            read_only_hint = false,
            destructive_hint = false,
            idempotent_hint = true,
            open_world_hint = false
        )
    )]
    async fn skip_next_copy(
        &self,
        context: RequestContext<RoleServer>,
    ) -> Result<Json<ChangedSaving>, String> {
        self.change_saving(&context, SavingChange::SkipNextCopy)
            .await
    }
}

impl MexboardServer {
    async fn change_saving(
        &self,
        context: &RequestContext<RoleServer>,
        change: SavingChange,
    ) -> Result<Json<ChangedSaving>, String> {
        call::<ChangeSaving>(&self.options, context, change)
            .await
            .map(|saving| Json(ChangedSaving { saving }))
    }
}
