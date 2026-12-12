use crate::domains::apps::{AppEntry, AppStoreRepository};

pub fn execute(store: &dyn AppStoreRepository) -> Vec<AppEntry> {
    store.load().data.apps
}
