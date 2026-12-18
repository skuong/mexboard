use super::api::FileTransferApiError;

/// Words the window can show for a failed request.
pub fn describe_error(error: &FileTransferApiError) -> String {
    let FileTransferApiError::Refused { reason, .. } = error else {
        return "Mexboard couldn't reach the server. Check your connection and try again.".into();
    };
    match reason.as_str() {
        "over-limit" => {
            "Your account already has 1 GB of files waiting. Try again once some are received."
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
