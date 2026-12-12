use crate::domains::apps::AppStoreRepository;

pub fn execute(store: &dyn AppStoreRepository) -> Vec<String> {
    store.load().data.categorias
}
