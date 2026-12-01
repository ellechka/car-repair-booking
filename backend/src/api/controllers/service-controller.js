import {listServices} from '../models/service-model.js';

const getServices = async (req, res) => {
    const services = await listServices();
    res.json(services);
};

export { getServices };
