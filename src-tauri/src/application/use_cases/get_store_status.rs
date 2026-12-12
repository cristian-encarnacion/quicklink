use crate::domains::apps::{AppStoreRepository, StoreStatus};

pub fn execute(store: &dyn AppStoreRepository) -> StoreStatus {
    let loaded = store.load();
    StoreStatus {
        warning: loaded.warning,
    }
}
