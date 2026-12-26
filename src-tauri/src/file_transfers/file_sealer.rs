use tokio::fs::File;
use tokio::io::{AsyncReadExt, Take};

use super::chunk_cipher::{seal_chunk, ChunkPosition, FileKey};
use super::compression_policy::ChunkEncoder;
use super::limits::{count_chunks, FILE_CHUNK_SIZE};
use super::sealed_transfer::SealedTransfer;

#[derive(Debug, thiserror::Error)]
#[error("{0} changed or moved while it was being sent.")]
pub struct FileChanged(String);

pub struct SealedChunk {
    pub index: u64,
    pub bytes: Vec<u8>,
    pub plaintext_length: u64,
}

/// Reads one file of a transfer and seals its chunks in order.
pub struct FileSealer {
    transfer_id: String,
    file_index: usize,
    file_name: String,
    file_size: u64,
    key: FileKey,
    encoder: ChunkEncoder,
    reader: Take<File>,
    next_chunk_index: u64,
}

impl FileSealer {
    pub async fn open(transfer: &SealedTransfer, file_index: usize) -> Result<Self, FileChanged> {
        let keyed = &transfer.files[file_index];
        let file = &keyed.file;
        let opened = File::open(&file.path)
            .await
            .map_err(|_| FileChanged(file.name.clone()))?;
        Ok(Self {
            transfer_id: transfer.id.clone(),
            file_index,
            file_name: file.name.clone(),
            file_size: file.size,
            key: keyed.key,
            encoder: ChunkEncoder::new(file.encoding),
            // Read no more than the size the manifest names, even if the file grew.
            reader: opened.take(file.size),
            next_chunk_index: 0,
        })
    }

    pub fn is_finished(&self) -> bool {
        self.next_chunk_index == count_chunks(self.file_size)
    }

    pub async fn seal_next_chunk(&mut self) -> Result<SealedChunk, FileChanged> {
        let index = self.next_chunk_index;
        let plaintext = self.read_chunk(index).await?;
        self.next_chunk_index += 1;
        let position = ChunkPosition {
            transfer_id: &self.transfer_id,
            file_index: self.file_index,
            chunk_index: index,
            is_last_chunk: self.next_chunk_index == count_chunks(self.file_size),
        };
        let plaintext_length = plaintext.len() as u64;
        Ok(SealedChunk {
            index,
            bytes: seal_chunk(&self.key, position, &self.encoder.encode(plaintext)),
            plaintext_length,
        })
    }

    async fn read_chunk(&mut self, index: u64) -> Result<Vec<u8>, FileChanged> {
        let mut plaintext = Vec::with_capacity(FILE_CHUNK_SIZE as usize);
        let read = (&mut self.reader)
            .take(FILE_CHUNK_SIZE)
            .read_to_end(&mut plaintext)
            .await;
        let expected = (self.file_size - index * FILE_CHUNK_SIZE).min(FILE_CHUNK_SIZE);
        if read.is_err() || plaintext.len() as u64 != expected {
            return Err(FileChanged(self.file_name.clone()));
        }
        Ok(plaintext)
    }
}
