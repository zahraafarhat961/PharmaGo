// Inventory entity discontinued completely as per updated schema

export const getInventoryList = async (req, res) => {
  res.json({ success: true, count: 0, data: [] });
};

export const addInventoryBatch = async (req, res) => {
  res.json({ success: true, message: 'Inventory tracking has been discontinued.' });
};

export const updateInventoryItem = async (req, res) => {
  res.json({ success: true, message: 'Inventory tracking has been discontinued.' });
};

export const deleteInventoryItem = async (req, res) => {
  res.json({ success: true, message: 'Inventory tracking has been discontinued.' });
};
