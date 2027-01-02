use serde::Serialize;

#[derive(Clone, Copy, Debug, Default, PartialEq, Eq, Serialize, specta::Type)]
#[serde(rename_all = "kebab-case")]
pub enum ConnectionStatus {
    #[default]
    Off,
    Connecting,
    Connected,
    Reconnecting,
    SignInEnded,
}

impl ConnectionStatus {
    pub fn is_on(self) -> bool {
        matches!(
            self,
            Self::Connecting | Self::Connected | Self::Reconnecting
        )
    }
}
