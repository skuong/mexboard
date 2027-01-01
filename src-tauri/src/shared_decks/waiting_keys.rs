use super::api_types::{DeckMember, ShareRole};
use super::deck_access::open_deck_key;
use super::member_keys::changes_for_waiting_members;
use super::sharing_context::SharingContext;

pub fn anyone_waiting_with_a_key(members: &[DeckMember]) -> bool {
    members.iter().any(|member| {
        member.role != ShareRole::Owner
            && !member.holds_current_deck_key
            && member.public_key.is_some()
    })
}

pub async fn hand_out_waiting_keys(
    context: &SharingContext<'_>,
    deck_id: &str,
) -> Result<bool, String> {
    let details = context.api.deck_details(deck_id).await?;
    let members = details.members.unwrap_or_default();
    if !anyone_waiting_with_a_key(&members) {
        return Ok(false);
    }
    let deck_key = open_deck_key(&context.key_pair, &details.deck)?;
    let changes = changes_for_waiting_members(&deck_key, deck_id, &members)?;
    context.api.save_members(deck_id, &changes).await?;
    Ok(true)
}
