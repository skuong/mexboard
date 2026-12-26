use tokio::sync::watch;

/// How a transfer ended, once it has.
pub struct EndSignal<End>(watch::Sender<Option<End>>);

impl<End: Clone> EndSignal<End> {
    pub fn new() -> Self {
        Self(watch::Sender::new(None))
    }

    pub fn has_ended(&self) -> bool {
        self.0.borrow().is_some()
    }

    pub fn announce(&self, end: End) {
        self.0.send_replace(Some(end));
    }

    pub async fn wait(&self) -> End {
        let mut updates = self.0.subscribe();
        let end = updates.wait_for(Option::is_some).await;
        let end = end.expect("the sender outlives this wait");
        end.clone().expect("the wait is for an end")
    }
}
