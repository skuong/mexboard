use tauri::{AppHandle, Manager};

use super::device_id::sync_device_id;
use super::protocol::SyncedClip;
use super::receive_clip::receive_missed_clip;
use super::WebSocketState;

struct Backlog {
    sent_from_here: Vec<String>,
    missed: Vec<SyncedClip>,
}

pub fn receive_backlog(app: &AppHandle, clips: Vec<SyncedClip>) {
    let state = app.state::<WebSocketState>();
    for clip in &clips {
        state.note_clip_received_at(clip.created_at);
    }
    let backlog = split_backlog(clips, sync_device_id(app).ok().as_deref());
    state
        .link
        .unsent_clips
        .send_all_but(&backlog.sent_from_here);
    for clip in backlog.missed {
        receive_missed_clip(app, clip);
    }
}

fn split_backlog(clips: Vec<SyncedClip>, this_device_id: Option<&str>) -> Backlog {
    let (own, missed): (Vec<_>, Vec<_>) = clips
        .into_iter()
        .partition(|clip| Some(clip.from_device_id.as_str()) == this_device_id);
    Backlog {
        sent_from_here: own.into_iter().map(|clip| clip.content).collect(),
        missed,
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    fn clip(content: &str, from_device_id: &str) -> SyncedClip {
        SyncedClip {
            content: content.into(),
            encrypted: true,
            created_at: 1,
            from_device_id: from_device_id.into(),
        }
    }

    #[test]
    fn clips_this_computer_sent_do_not_come_back_as_missed_ones() {
        let clips = vec![clip("from here", "laptop"), clip("from the phone", "phone")];
        let backlog = split_backlog(clips, Some("laptop"));
        assert_eq!(backlog.sent_from_here, ["from here"]);
        assert_eq!(backlog.missed.len(), 1);
        assert_eq!(backlog.missed[0].content, "from the phone");
    }
}
