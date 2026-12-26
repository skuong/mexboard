use std::sync::Arc;

use crate::file_transfers::file_sealer::{FileChanged, FileSealer, SealedChunk};
use crate::file_transfers::sealed_transfer::SealedTransfer;

#[derive(Debug, thiserror::Error)]
pub enum SealError {
    #[error("the chunk isn't the one that comes next")]
    OutOfOrder,
    #[error(transparent)]
    FileChanged(#[from] FileChanged),
}

/// Seals a transfer's chunks as the phone asks for them, each once and in order.
pub struct TransferSealer {
    transfer: Arc<SealedTransfer>,
    next_file_index: usize,
    next_chunk_index: u64,
    open_file: Option<FileSealer>,
}

impl TransferSealer {
    pub fn new(transfer: Arc<SealedTransfer>) -> Self {
        Self {
            transfer,
            next_file_index: 0,
            next_chunk_index: 0,
            open_file: None,
        }
    }

    pub fn is_finished(&self) -> bool {
        self.next_file_index == self.transfer.files.len()
    }

    pub async fn seal_chunk(
        &mut self,
        file_index: usize,
        chunk_index: u64,
    ) -> Result<SealedChunk, SealError> {
        let is_next = (file_index, chunk_index) == (self.next_file_index, self.next_chunk_index);
        if self.is_finished() || !is_next {
            return Err(SealError::OutOfOrder);
        }
        let mut file = match self.open_file.take() {
            Some(file) => file,
            None => FileSealer::open(&self.transfer, file_index).await?,
        };
        let chunk = file.seal_next_chunk().await?;
        if file.is_finished() {
            self.next_file_index += 1;
            self.next_chunk_index = 0;
        } else {
            self.next_chunk_index += 1;
            self.open_file = Some(file);
        }
        Ok(chunk)
    }
}
