use crate::domains::apps::AppStoreRepository;
use crate::domains::categories::delete_category;

pub fn execute(store: &dyn AppStoreRepository, name: String) -> Result<Vec<String>, String> {
    let mut data = store.load().data;
    delete_category(&mut data, &name)?;
    store.save(&data)?;
    Ok(data.categorias)
}
