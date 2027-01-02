use mexboard_protocol::methods::app::Hello;
use mexboard_protocol::{mxb_turned_off, Method, ResponseError};

pub fn check(is_mxb_allowed: bool, method: &str) -> Result<(), ResponseError> {
    if is_mxb_allowed || method == Hello::NAME {
        return Ok(());
    }
    Err(mxb_turned_off())
}

#[cfg(test)]
mod tests {
    use super::*;
    use mexboard_protocol::methods::app::{ShowWindow, Status};
    use mexboard_protocol::methods::clip::GetClip;
    use mexboard_protocol::methods::doctor::RunDoctor;
    use mexboard_protocol::methods::settings::SetSetting;
    use mexboard_protocol::ErrorCode;

    #[test]
    fn while_off_a_program_can_say_hello_and_learn_the_version() {
        assert!(check(false, Hello::NAME).is_ok());
    }

    #[test]
    fn while_off_nothing_is_read_or_changed() {
        for method in [
            Status::NAME,
            GetClip::NAME,
            SetSetting::NAME,
            ShowWindow::NAME,
            RunDoctor::NAME,
            "a.method.added.later",
        ] {
            let refusal = check(false, method).unwrap_err();
            assert_eq!(refusal.data.code, ErrorCode::MxbTurnedOff, "{method}");
        }
    }

    #[test]
    fn once_allowed_every_method_goes_on() {
        assert!(check(true, GetClip::NAME).is_ok());
    }
}
