import 'dotenv/config';


// Do not Use the following:
// {
//   name: 'ipdata.co',
//   desc: 'free tier restricted to non-commercial use'
// },
// {
//   name: 'ip-api.com/',
//   desc: 'free tier restricted to non-commercial use',
// },

export const getCoordinatesFromLoc = (loc) => {
  if (loc) {
    const [lng, lat] = loc.split(',');
    return {latitude: Number(lat), longitude: Number(lng)};
  }

  return {latitude: 0, longitude: 0};
};

const rOffset = /^([+-])?(\d{2}):?(\d{2})$/;

/**
 * Converts an ISO8601 timezone offset string to a numeric offset in hours
 * @param {string} offset - ISO8601 offset string (e.g., '+05:30', '-08:00', 'Z', '+00:00')
 * @returns {number} - Offset in hours (e.g., 5.5, -8, 0)
 */
export const tzOffsetToHours = (offset) => {
  if (!offset || offset === 'Z' || typeof offset !== 'string') {
    return 0;
  }

  // Match ISO8601 offset format: +HH:MM or -HH:MM
  const offsetParts = rOffset.exec(offset);

  if (!offsetParts) {
    return 0;
  }

  const [, sign, hours, minutes] = offsetParts;
  const hoursNum = parseInt(hours, 10);
  const minutesNum = parseInt(minutes, 10);
  const totalHours = hoursNum + (minutesNum / 60);

  // Apply sign
  return sign === '-' ? -totalHours : totalHours;
};

export const geoipServices = [
  {
    name: 'ifconfig.co',
    key: true,
    getUrl: (ip) => {
      return ip ? `https://ifconfig.co/json?ip=${ip}` : 'https://ifconfig.co/json';
    },
    getData: (data) => {

      return {
        country: data.country_iso,
        countryCode: data.country_iso,
        countryName: data.country,
        region: data.region_name,
        regionCode: data.region_code,
        timezone: data.time_zone,
        latitude: data.latitude,
        longitude: data.longitude,
      };
    },
  },
  {
    name: 'abstractapi.com',
    key: process.env.ABSTRACT_API_KEY,
    getUrl(ip) {
      const url = 'https://ip-intelligence.abstractapi.com/v1/';

      return `${url}?api_key=${this.key}&ip_address=${ip}`;
    },
    getData: (data) => {
      const {timezone, security} = data;
      const {country, country_code, region, region_iso_code, latitude, longitude} = data?.location ?? {};

      return {
        country: country_code,
        countryCode: country_code,
        countryName: country,
        region,
        regionCode: region_iso_code,
        timezone: timezone.name,
        // timezoneOffset (GMT) in hours:
        timezoneOffset: timezone.gmt_offset,
        latitude,
        longitude,
        security,
      };

    },
  },
  {
    name: 'ipapi.co',
    key: true,
    getUrl: (ip) => {
      return `https://ipapi.co/${ip}/json/`;
    },
    getData: (data) => {
      const {country, timezone, region, latitude, longitude} = data;

      return {
        country,
        countryCode: country,
        countryName: data.country_name,
        region,
        regionCode: data.region_code,
        timezone,
        // timezoneOffset (UTC) in hours:
        timezoneOffset: parseInt(data.utc_offset) / 100,
        latitude,
        longitude,
      };
    },
  },
  {
    name: 'ip2location.io',
    key: process.env.IP2LOCATION_KEY,
    getUrl(ip) {
      return `https://api.ip2location.io/?key=${this.key}&ip=${ip}`;
    },
    getData: (data) => {
      return {
        country: data.country_code,
        countryCode: data.country_code,
        countryName: data.country_name,
        region: data.region_name,
        city: data.city_name,
        latitude: data.latitude,
        longitude: data.longitude,
        zip: data.zip_code,
        timezoneOffset: tzOffsetToHours(data.time_zone),
      };
    },
  },
  {
    name: 'ipwhois.app',
    key: true,
    getUrl(ip = '') {
      return `http://ipwhois.app/json/${ip}`;
    },
    getData: (data) => {
      const {region, timezone, latitude, longitude} = data;

      return {
        country: data.country_code,
        countryCode: data.country_code,
        countryName: data.country,
        region,
        timezone,
        latitude,
        longitude,
      };
    },
  },
  {
    name: 'ipinfo.io',
    key: process.env.IPINFO_KEY,
    getUrl(ip) {
      return `https://ipinfo.io/${ip}?token=${this.key}`;
    },
    getData: (data) => {
      const {country, timezone, region} = data;
      // const countryName = countryData[country]?.name;
      const {latitude, longitude} = getCoordinatesFromLoc(data.loc);

      return {
        country,
        countryCode: country,
        region,
        timezone,
        latitude,
        longitude,
        // countryName,
        // regionCode: na,
      };
    },
  },
  {
    name: 'ipstack.com',
    key: process.env.IPSTACK_KEY,
    notes: 'Free tier limited to 100 requests per month',
    getUrl(ip) {
      return `http://api.ipstack.com/${ip}?access_key=${this.key}`;
    },
    getData: (data) => {

      return {
        country: data.country_code,
        countryCode: data.country_code,
        countryName: data.country_name,
        region: data.region_name,
        regionCode: data.region_code,
        latitude: data.latitude,
        longitude: data.longitude,
      };
    },
  },
];
