use mexboard_protocol::methods::app::{Hello, PasteNext, ShowWindow, Status};
use mexboard_protocol::methods::clip::{GetClip, ListClips};
use mexboard_protocol::methods::clip_actions::{
    AddClip, ClearClips, CopyClip, DeleteClip, PasteClip, SetFavorite,
};
use mexboard_protocol::methods::doctor::RunDoctor;
use mexboard_protocol::methods::paste_clips::PasteClips;
use mexboard_protocol::methods::saving::ChangeSaving;
use mexboard_protocol::methods::send_files::OpenSendDialog;
use mexboard_protocol::methods::settings::{GetSetting, ListSettings, ResetSetting, SetSetting};
use mexboard_protocol::{ErrorCode, Method, ResponseError};
use serde_json::Value;
use tauri::AppHandle;

use super::caller::Caller;
use super::drawing_router;
use super::handlers::{app_actions, clip_read, clip_write, doctor, send_files, settings, status};
use super::library_router;

pub async fn dispatch(
    app: &AppHandle,
    caller: &Caller,
    method: &str,
    params: Value,
) -> Result<Value, ResponseError> {
    match method {
        Hello::NAME => reply::<Hello>(app_actions::hello(parse::<Hello>(params)?)),
        Status::NAME => reply::<Status>(status::status(app).await?),
        ShowWindow::NAME => reply::<ShowWindow>(app_actions::show_window(app)),
        PasteNext::NAME => reply::<PasteNext>(app_actions::paste_next(app)),
        ChangeSaving::NAME => reply::<ChangeSaving>(app_actions::change_saving(
            app,
            parse::<ChangeSaving>(params)?,
        )),
        ListClips::NAME => reply::<ListClips>(clip_read::list(app, parse::<ListClips>(params)?)?),
        GetClip::NAME => reply::<GetClip>(clip_read::get(app, caller, parse::<GetClip>(params)?)?),
        AddClip::NAME => reply::<AddClip>(clip_write::add(app, parse::<AddClip>(params)?).await?),
        CopyClip::NAME => {
            reply::<CopyClip>(clip_write::copy(app, parse::<CopyClip>(params)?).await?)
        }
        PasteClip::NAME => {
            reply::<PasteClip>(clip_write::paste(app, parse::<PasteClip>(params)?).await?)
        }
        PasteClips::NAME => reply::<PasteClips>(
            clip_write::paste_together(app, parse::<PasteClips>(params)?).await?,
        ),
        SetFavorite::NAME => reply::<SetFavorite>(clip_write::set_favorite(
            app,
            parse::<SetFavorite>(params)?,
        )?),
        DeleteClip::NAME => {
            reply::<DeleteClip>(clip_write::delete(app, parse::<DeleteClip>(params)?)?)
        }
        ClearClips::NAME => {
            reply::<ClearClips>(clip_write::clear(app, parse::<ClearClips>(params)?)?)
        }
        OpenSendDialog::NAME => reply::<OpenSendDialog>(
            send_files::open_send_dialog(app, parse::<OpenSendDialog>(params)?).await?,
        ),
        ListSettings::NAME => reply::<ListSettings>(settings::list(app)),
        GetSetting::NAME => reply::<GetSetting>(settings::get(app, parse::<GetSetting>(params)?)?),
        SetSetting::NAME => reply::<SetSetting>(settings::set(app, parse::<SetSetting>(params)?)?),
        ResetSetting::NAME => {
            reply::<ResetSetting>(settings::reset(app, parse::<ResetSetting>(params)?)?)
        }
        RunDoctor::NAME => reply::<RunDoctor>(doctor::run(app).await),
        drawing if drawing_router::handles(drawing) => {
            drawing_router::dispatch(app, drawing, params).await
        }
        library if library_router::handles(library) => {
            library_router::dispatch(app, library, params).await
        }
        unknown => Err(ResponseError::new(
            ErrorCode::UnknownMethod,
            format!("There's no method named {unknown}."),
        )
        .with_hint("Update Mexboard, or check the method name.")),
    }
}

pub(super) fn parse<M: Method>(params: Value) -> Result<M::Params, ResponseError> {
    let params = if params.is_null() {
        Value::Object(Default::default())
    } else {
        params
    };
    serde_json::from_value(params).map_err(|error| {
        ResponseError::new(
            ErrorCode::InvalidRequest,
            format!("The parameters for {} don't fit: {error}", M::NAME),
        )
    })
}

pub(super) fn reply<M: Method>(output: M::Output) -> Result<Value, ResponseError> {
    serde_json::to_value(output)
        .map_err(|error| ResponseError::new(ErrorCode::Internal, error.to_string()))
}

#[cfg(test)]
mod tests {
    use super::parse;
    use mexboard_protocol::methods::app::Status;
    use mexboard_protocol::methods::clip::GetClip;
    use mexboard_protocol::ErrorCode;
    use serde_json::Value;

    #[test]
    fn a_method_without_parameters_may_leave_them_out() {
        assert!(parse::<Status>(Value::Null).is_ok());
    }

    #[test]
    fn a_missing_parameter_is_an_invalid_request() {
        let refusal = parse::<GetClip>(Value::Null).err().unwrap();
        assert_eq!(refusal.data.code, ErrorCode::InvalidRequest);
    }
}
