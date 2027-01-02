use std::collections::VecDeque;
use std::sync::{Mutex, MutexGuard, PoisonError};

use tokio::sync::Notify;

pub const MAX_CLIPS: usize = 50;

#[derive(Clone, PartialEq, Eq)]
enum Delivery {
    Waiting,
    Sent { sealed_content: String },
}

#[derive(Clone)]
pub struct ClipToSend {
    pub id: u64,
    pub text: String,
    delivery: Delivery,
}

#[derive(Default)]
struct ClipQueue {
    clips: VecDeque<ClipToSend>,
    last_id: u64,
    is_paused: bool,
}

#[derive(Default)]
pub struct ClipsToSend {
    queue: Mutex<ClipQueue>,
    queue_changed: Notify,
}

impl ClipsToSend {
    pub fn add(&self, text: String) {
        let mut queue = self.lock_queue();
        queue.last_id += 1;
        let clip = ClipToSend {
            id: queue.last_id,
            text,
            delivery: Delivery::Waiting,
        };
        queue.clips.push_back(clip);
        if queue.clips.len() > MAX_CLIPS {
            queue.clips.pop_front();
        }
        self.queue_changed.notify_one();
    }

    pub async fn next_waiting_clip(&self) -> ClipToSend {
        loop {
            if let Some(clip) = self.first_waiting_clip() {
                return clip;
            }
            self.queue_changed.notified().await;
        }
    }

    pub fn mark_sent(&self, clip_id: u64, sealed_content: String) {
        let mut queue = self.lock_queue();
        if let Some(clip) = queue.clips.iter_mut().find(|clip| clip.id == clip_id) {
            clip.delivery = Delivery::Sent { sealed_content };
        }
    }

    pub fn remove_sent_up_to(&self, clip_id: u64) {
        self.lock_queue()
            .clips
            .retain(|clip| clip.id > clip_id || clip.delivery == Delivery::Waiting);
    }

    pub fn pause_until_server_lists_its_clips(&self) {
        self.lock_queue().is_paused = true;
    }

    pub fn resume_without_clips_on_server(&self, contents_on_server: &[String]) {
        let mut queue = self.lock_queue();
        queue.clips.retain(|clip| match &clip.delivery {
            Delivery::Waiting => true,
            Delivery::Sent { sealed_content } => !contents_on_server.contains(sealed_content),
        });
        for lost_clip in &mut queue.clips {
            lost_clip.delivery = Delivery::Waiting;
        }
        queue.is_paused = false;
        self.queue_changed.notify_one();
    }

    pub fn remove(&self, clip_id: u64) {
        self.lock_queue().clips.retain(|clip| clip.id != clip_id);
    }

    pub fn clear(&self) {
        self.lock_queue().clips.clear();
    }

    fn first_waiting_clip(&self) -> Option<ClipToSend> {
        let queue = self.lock_queue();
        if queue.is_paused {
            return None;
        }
        let mut clips = queue.clips.iter();
        clips
            .find(|clip| clip.delivery == Delivery::Waiting)
            .cloned()
    }

    fn lock_queue(&self) -> MutexGuard<'_, ClipQueue> {
        self.queue.lock().unwrap_or_else(PoisonError::into_inner)
    }

    #[cfg(test)]
    pub fn texts(&self) -> Vec<String> {
        let queue = self.lock_queue();
        queue.clips.iter().map(|clip| clip.text.clone()).collect()
    }
}
