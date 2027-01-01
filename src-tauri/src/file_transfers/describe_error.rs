use super::api::FileTransferApiError;

pub fn describe_error(error: &FileTransferApiError) -> String {
    let FileTransferApiError::Refused { reason, .. } = error else {
        return "Mexboard couldn't reach the server. Check your connection and try again.".into();
    };
    match reason.as_str() {
        "over-limit" => {
            "Your plan has no room for more waiting files. Try again once some are received.".into()
        }
        "file-too-large" => {
            "A file is larger than your plan allows. See your plan in Settings, Cloud.".into()
        }
        "monthly-limit" => {
            "You've used this month's file sending. It starts again on the 1st. See Settings, Cloud."
                .into()
        }
        "encryption-required" => "Turn on end-to-end encryption to send files.".into(),
        "wrong-key" => "This computer's encryption key doesn't match your account's.".into(),
        "invalid-recipients" => {
            "A chosen device can't receive files yet. Update Mexboard on it first.".into()
        }
        "not-found" => "These files are no longer on the server.".into(),
        _ => format!("The server turned the transfer down ({reason})."),
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    fn refused(reason: &str) -> String {
        describe_error(&FileTransferApiError::Refused {
            status: 413,
            reason: reason.into(),
        })
    }

    #[test]
    fn each_plan_limit_says_what_ran_out() {
        assert!(refused("file-too-large").contains("larger than your plan allows"));
        assert!(refused("monthly-limit").contains("starts again on the 1st"));
        assert!(refused("over-limit").contains("no room for more waiting files"));
    }

    #[test]
    fn a_reason_from_a_newer_server_is_still_shown() {
        assert!(refused("something-new").contains("something-new"));
    }
}
