use tokio_tungstenite::tungstenite::{Bytes, Message};

pub fn ping_with_clip_id(clip_id: u64) -> Message {
    Message::Ping(Bytes::copy_from_slice(&clip_id.to_be_bytes()))
}

pub fn read_arrived_clip_id(answer: &Bytes) -> Option<u64> {
    let clip_id_bytes = answer.as_ref().try_into().ok()?;
    Some(u64::from_be_bytes(clip_id_bytes))
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn the_server_returns_the_id_of_the_clip_that_arrived() {
        let Message::Ping(returned_by_server) = ping_with_clip_id(7) else {
            panic!("not a ping");
        };
        assert_eq!(read_arrived_clip_id(&returned_by_server), Some(7));
    }

    #[test]
    fn the_answer_to_a_plain_server_check_names_no_clip() {
        assert_eq!(read_arrived_clip_id(&Bytes::new()), None);
    }
}
