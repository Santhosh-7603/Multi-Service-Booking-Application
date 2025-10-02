import Service from "../models/Service.js";

const getServices = async (req, res) => {
  try {
    const keyword = req.query.q
      ? { $or: [{ name: { $regex: req.query.q, $options: "i" } }, { description: { $regex: req.query.q, $options: "i" } }] }
      : {};
    const services = await Service.find(keyword);
    res.json(services);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const createService = async (req, res) => {
  const { name, description, price, duration, image, availability } = req.body;
  try {
    const service = await Service.create({ name, description, price, duration, image, availability });
    res.status(201).json(service);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

const updateService = async (req, res) => {
  try {
    const service = await Service.findById(req.params.id);
    if (!service) return res.status(404).json({ message: "Service not found" });

    Object.assign(service, req.body);
    await service.save();
    res.json(service);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

const deleteService = async (req, res) => {
  try {
    const service = await Service.findById(req.params.id);
    if (!service) return res.status(404).json({ message: "Service not found" });

    await service.deleteOne();
    res.json({ message: "Service removed" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export { getServices, createService, updateService, deleteService };
