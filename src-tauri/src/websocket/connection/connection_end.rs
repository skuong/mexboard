use std::fmt;

#[derive(Debug, PartialEq, Eq)]
pub enum ConnectionEnd {
    Lost(String),
    SignInEnded,
}

impl fmt::Display for ConnectionEnd {
    fn fmt(&self, formatter: &mut fmt::Formatter<'_>) -> fmt::Result {
        match self {
            Self::Lost(reason) => write!(formatter, "{reason}"),
            Self::SignInEnded => write!(formatter, "the server no longer accepts this sign-in"),
        }
    }
}
