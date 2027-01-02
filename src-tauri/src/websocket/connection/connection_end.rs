pub enum ConnectionEnd {
    Lost { reason: String },
    SignInEnded,
}

impl ConnectionEnd {
    pub fn lost(reason: impl ToString) -> Self {
        Self::Lost {
            reason: reason.to_string(),
        }
    }
}
