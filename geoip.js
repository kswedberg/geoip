import {publicIp} from 'public-ip';
import {geoipServices} from './geoip-services.js';

export const getPossibleServices = () => {
  // const userService = geoipService && geoipServices.find((service) => service.name === geoipService);
  const shuffledServices = geoipServices.sort(() => Math.random() - 0.5);

  return shuffledServices.filter((service) => !!service.key);
};

/**
   * Get geographical information based on user's IP address
   * IP address is provided by the client's request
   * See src/plugins/vue-formulate/components/b-phone.vue for example
   *
   * Possible alternative: https://developers.google.com/maps/documentation/javascript/examples/places-autocomplete-addressform#maps_places_autocomplete_addressform-javascript
   */
export const useGeoip = async(geoipService) => {
  const services = getPossibleServices(geoipService);
  const ip = await publicIp();

  const listServices = () => {
    return geoipServices
    .filter((service) => !!service.key)
    .map((service) => service.name);
  };


  const getLocation = async(service, req = {}) => {
    if (!services.length) {
      return {error: true, message: 'No services available'};
    }

    const serviceObject = service ? services.find((s) => s.name === service) : services.pop();

    if (!serviceObject) {
      return {error: true, message: 'Service not found'};
    }

    const url = serviceObject.getUrl(ip);

    req.failures = req.failures || [];

    try {

      const data = await fetch(url)
      .then((res) => {
        if (!res.ok) {
          throw new Error(`Failed to fetch ${url}: ${res.statusText}`);
        }

        return res.json();
      });

      const json = serviceObject.getData(data);

      json.service = serviceObject.name;
      json.url = url;
      json.ip = ip;
      json.failures = req.failures;

      return json;
    } catch (err) {
      // console.error(err);

      // If request failed, try with the next randomly-shuffled service
      if (ip) {
        req.failures.push(serviceObject.name);
        req.ip = ip;

        return getLocation(null, req);
      }

      return {error: true, message: err.message, failures: req.failures};
    }
  };

  const getAllLocations = async() => {
    const locations = [];
    const all = listServices();

    for (const service of all) {
      const location = getLocation(null, {ip});

      locations.push(location);
    }

    const allLocations = await Promise.all(locations);

    return allLocations;
  };

  return {getLocation, getAllLocations, listServices};
};
