use crate::domains::apps::ports::find_app_index;
use crate::domains::apps::{AppEntry, AppStoreRepository};
use crate::domains::categories::normalize_category;

pub fn execute(
    store: &dyn AppStoreRepository,
    id: String,
    categorias: Vec<String>,
) -> Result<AppEntry, String> {
    let mut data = store.load().data;
    let idx = find_app_index(&data.apps, &id)?;

    data.apps[idx].categorias = categorias
        .into_iter()
        .map(|c| normalize_category(&c))
        .filter(|c| !c.is_empty())
        .collect();
    let entry = data.apps[idx].clone();

    store.save(&data)?;
    Ok(entry)
}
